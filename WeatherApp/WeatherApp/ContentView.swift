import SwiftUI

struct ContentView: View {
    @StateObject private var viewModel = WeatherViewModel()
    @State private var showSearch = false

    var body: some View {
        ZStack {
            BackgroundGradient(icon: viewModel.weather.icon)

            ScrollView(showsIndicators: false) {
                VStack(spacing: 20) {
                    HeaderView(
                        location: viewModel.weather.location,
                        showSearch: $showSearch
                    )

                    CurrentWeatherView(weather: viewModel.weather)

                    WeatherDetailsView(weather: viewModel.weather)

                    HourlyForecastView(hourly: viewModel.weather.hourlyForecast)

                    DailyForecastView(daily: viewModel.weather.dailyForecast)

                    Spacer(minLength: 50)
                }
                .padding()
            }
            .refreshable {
                await viewModel.refresh()
            }

            if viewModel.isLoading {
                LoadingView()
            }

            if showSearch {
                SearchOverlay(
                    searchText: $viewModel.searchCity,
                    isPresented: $showSearch,
                    onSearch: {
                        Task {
                            await viewModel.searchWeather()
                        }
                    }
                )
            }
        }
        .onAppear {
            viewModel.requestLocationAndFetch()
        }
        .alert("Ошибка", isPresented: .constant(viewModel.errorMessage != nil)) {
            Button("OK") {
                viewModel.errorMessage = nil
            }
        } message: {
            Text(viewModel.errorMessage ?? "")
        }
    }
}

struct BackgroundGradient: View {
    let icon: WeatherIcon

    var body: some View {
        LinearGradient(
            colors: gradientColors,
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .ignoresSafeArea()
    }

    private var gradientColors: [Color] {
        switch icon {
        case .sunny:
            return [Color(red: 0.4, green: 0.7, blue: 1.0), Color(red: 0.2, green: 0.5, blue: 0.9)]
        case .partlyCloudy:
            return [Color(red: 0.5, green: 0.7, blue: 0.9), Color(red: 0.3, green: 0.5, blue: 0.7)]
        case .cloudy:
            return [Color(red: 0.5, green: 0.55, blue: 0.6), Color(red: 0.35, green: 0.4, blue: 0.45)]
        case .rain, .heavyRain:
            return [Color(red: 0.3, green: 0.4, blue: 0.5), Color(red: 0.2, green: 0.25, blue: 0.35)]
        case .thunderstorm:
            return [Color(red: 0.2, green: 0.25, blue: 0.35), Color(red: 0.1, green: 0.15, blue: 0.25)]
        case .snow:
            return [Color(red: 0.7, green: 0.8, blue: 0.9), Color(red: 0.5, green: 0.6, blue: 0.75)]
        case .fog:
            return [Color(red: 0.6, green: 0.65, blue: 0.7), Color(red: 0.45, green: 0.5, blue: 0.55)]
        case .night, .nightCloudy, .nightRain:
            return [Color(red: 0.1, green: 0.15, blue: 0.3), Color(red: 0.05, green: 0.1, blue: 0.2)]
        }
    }
}

struct HeaderView: View {
    let location: String
    @Binding var showSearch: Bool

    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(location)
                    .font(.title)
                    .fontWeight(.semibold)
                    .foregroundColor(.white)

                Text(formattedDate)
                    .font(.subheadline)
                    .foregroundColor(.white.opacity(0.8))
            }

            Spacer()

            Button(action: { showSearch = true }) {
                Image(systemName: "magnifyingglass")
                    .font(.title2)
                    .foregroundColor(.white)
                    .padding(12)
                    .background(Color.white.opacity(0.2))
                    .clipShape(Circle())
            }
        }
    }

    private var formattedDate: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "ru_RU")
        formatter.dateFormat = "EEEE, d MMMM"
        return formatter.string(from: Date()).capitalized
    }
}

struct CurrentWeatherView: View {
    let weather: SimpleWeather

    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: weather.icon.rawValue)
                .font(.system(size: 100))
                .foregroundColor(.white)
                .shadow(color: .black.opacity(0.1), radius: 10, x: 0, y: 5)

            Text("\(weather.temperature)°")
                .font(.system(size: 80, weight: .thin))
                .foregroundColor(.white)

            Text(weather.condition)
                .font(.title2)
                .foregroundColor(.white.opacity(0.9))

            Text("Ощущается как \(weather.feelsLike)°")
                .font(.subheadline)
                .foregroundColor(.white.opacity(0.7))
        }
        .padding(.vertical, 30)
    }
}

struct WeatherDetailsView: View {
    let weather: SimpleWeather

    var body: some View {
        HStack(spacing: 30) {
            DetailItem(icon: "humidity.fill", value: "\(weather.humidity)%", label: "Влажность")
            DetailItem(icon: "wind", value: "\(weather.windSpeed) км/ч", label: "Ветер")
        }
        .padding()
        .background(Color.white.opacity(0.15))
        .cornerRadius(20)
    }
}

struct DetailItem: View {
    let icon: String
    let value: String
    let label: String

    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: icon)
                .font(.title2)
                .foregroundColor(.white)

            Text(value)
                .font(.headline)
                .foregroundColor(.white)

            Text(label)
                .font(.caption)
                .foregroundColor(.white.opacity(0.7))
        }
        .frame(maxWidth: .infinity)
    }
}

struct HourlyForecastView: View {
    let hourly: [SimpleWeather.HourlyItem]

    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            Label("Почасовой прогноз", systemImage: "clock")
                .font(.headline)
                .foregroundColor(.white)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 20) {
                    ForEach(hourly) { item in
                        HourlyItemView(item: item)
                    }
                }
                .padding(.horizontal, 5)
            }
        }
        .padding()
        .background(Color.white.opacity(0.15))
        .cornerRadius(20)
    }
}

struct HourlyItemView: View {
    let item: SimpleWeather.HourlyItem

    var body: some View {
        VStack(spacing: 10) {
            Text(item.hour)
                .font(.caption)
                .foregroundColor(.white.opacity(0.8))

            Image(systemName: item.icon.rawValue)
                .font(.title2)
                .foregroundColor(.white)

            Text("\(item.temperature)°")
                .font(.headline)
                .foregroundColor(.white)

            if item.chanceOfRain > 0 {
                HStack(spacing: 2) {
                    Image(systemName: "drop.fill")
                        .font(.caption2)
                    Text("\(item.chanceOfRain)%")
                        .font(.caption2)
                }
                .foregroundColor(.cyan)
            }
        }
        .frame(width: 60)
    }
}

struct DailyForecastView: View {
    let daily: [SimpleWeather.DailyItem]

    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            Label("Прогноз на 5 дней", systemImage: "calendar")
                .font(.headline)
                .foregroundColor(.white)

            VStack(spacing: 15) {
                ForEach(daily) { item in
                    DailyItemView(item: item)
                }
            }
        }
        .padding()
        .background(Color.white.opacity(0.15))
        .cornerRadius(20)
    }
}

struct DailyItemView: View {
    let item: SimpleWeather.DailyItem

    var body: some View {
        HStack {
            Text(item.day)
                .font(.body)
                .foregroundColor(.white)
                .frame(width: 80, alignment: .leading)

            if item.chanceOfRain > 0 {
                HStack(spacing: 2) {
                    Image(systemName: "drop.fill")
                        .font(.caption)
                    Text("\(item.chanceOfRain)%")
                        .font(.caption)
                }
                .foregroundColor(.cyan)
                .frame(width: 50)
            } else {
                Spacer()
                    .frame(width: 50)
            }

            Spacer()

            Image(systemName: item.icon.rawValue)
                .font(.title3)
                .foregroundColor(.white)
                .frame(width: 40)

            HStack(spacing: 8) {
                Text("\(item.high)°")
                    .font(.body)
                    .foregroundColor(.white)

                Text("\(item.low)°")
                    .font(.body)
                    .foregroundColor(.white.opacity(0.6))
            }
            .frame(width: 70, alignment: .trailing)
        }
    }
}

struct LoadingView: View {
    var body: some View {
        ZStack {
            Color.black.opacity(0.3)
                .ignoresSafeArea()

            VStack(spacing: 15) {
                ProgressView()
                    .scaleEffect(1.5)
                    .tint(.white)

                Text("Загрузка...")
                    .foregroundColor(.white)
            }
            .padding(30)
            .background(Color.black.opacity(0.5))
            .cornerRadius(15)
        }
    }
}

struct SearchOverlay: View {
    @Binding var searchText: String
    @Binding var isPresented: Bool
    let onSearch: () -> Void

    var body: some View {
        ZStack {
            Color.black.opacity(0.5)
                .ignoresSafeArea()
                .onTapGesture {
                    isPresented = false
                }

            VStack(spacing: 20) {
                HStack {
                    Text("Поиск города")
                        .font(.headline)
                        .foregroundColor(.white)

                    Spacer()

                    Button(action: { isPresented = false }) {
                        Image(systemName: "xmark.circle.fill")
                            .font(.title2)
                            .foregroundColor(.white.opacity(0.7))
                    }
                }

                HStack {
                    TextField("Введите название города", text: $searchText)
                        .textFieldStyle(.plain)
                        .padding()
                        .background(Color.white.opacity(0.2))
                        .cornerRadius(10)
                        .foregroundColor(.white)
                        .submitLabel(.search)
                        .onSubmit {
                            onSearch()
                            isPresented = false
                        }

                    Button(action: {
                        onSearch()
                        isPresented = false
                    }) {
                        Image(systemName: "magnifyingglass")
                            .font(.title2)
                            .foregroundColor(.white)
                            .padding(12)
                            .background(Color.blue)
                            .cornerRadius(10)
                    }
                }
            }
            .padding()
            .background(Color(red: 0.2, green: 0.25, blue: 0.35))
            .cornerRadius(20)
            .padding(.horizontal, 30)
        }
    }
}

#Preview {
    ContentView()
}

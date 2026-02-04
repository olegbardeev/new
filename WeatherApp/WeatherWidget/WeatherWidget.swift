import WidgetKit
import SwiftUI

struct WeatherEntry: TimelineEntry {
    let date: Date
    let weather: SimpleWeather
}

struct WeatherProvider: TimelineProvider {
    func placeholder(in context: Context) -> WeatherEntry {
        WeatherEntry(date: Date(), weather: .placeholder)
    }

    func getSnapshot(in context: Context, completion: @escaping (WeatherEntry) -> Void) {
        let entry = WeatherEntry(date: Date(), weather: .placeholder)
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<WeatherEntry>) -> Void) {
        Task {
            do {
                let weather = try await WeatherService.shared.fetchWeather(city: "Moscow")
                let entry = WeatherEntry(date: Date(), weather: weather)
                let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
                let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
                completion(timeline)
            } catch {
                let entry = WeatherEntry(date: Date(), weather: .placeholder)
                let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date())!
                let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
                completion(timeline)
            }
        }
    }
}

struct WeatherWidgetEntryView: View {
    var entry: WeatherProvider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(weather: entry.weather)
        case .systemMedium:
            MediumWidgetView(weather: entry.weather)
        case .systemLarge:
            LargeWidgetView(weather: entry.weather)
        default:
            SmallWidgetView(weather: entry.weather)
        }
    }
}

struct SmallWidgetView: View {
    let weather: SimpleWeather

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(
                    LinearGradient(
                        colors: gradientColors(for: weather.icon),
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )

            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: weather.icon.rawValue)
                        .font(.title)
                        .foregroundColor(.white)
                    Spacer()
                }

                Spacer()

                Text("\(weather.temperature)°")
                    .font(.system(size: 42, weight: .light))
                    .foregroundColor(.white)

                Text(weather.location)
                    .font(.caption)
                    .foregroundColor(.white.opacity(0.8))
                    .lineLimit(1)
            }
            .padding()
        }
    }
}

struct MediumWidgetView: View {
    let weather: SimpleWeather

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(
                    LinearGradient(
                        colors: gradientColors(for: weather.icon),
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )

            HStack(spacing: 20) {
                VStack(alignment: .leading, spacing: 8) {
                    Image(systemName: weather.icon.rawValue)
                        .font(.largeTitle)
                        .foregroundColor(.white)

                    Text("\(weather.temperature)°")
                        .font(.system(size: 48, weight: .light))
                        .foregroundColor(.white)

                    Text(weather.location)
                        .font(.subheadline)
                        .foregroundColor(.white.opacity(0.8))

                    Text(weather.condition)
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.7))
                }

                Spacer()

                VStack(spacing: 8) {
                    ForEach(weather.hourlyForecast.prefix(4)) { hour in
                        HStack {
                            Text(hour.hour)
                                .font(.caption2)
                                .foregroundColor(.white.opacity(0.7))
                                .frame(width: 45, alignment: .leading)

                            Image(systemName: hour.icon.rawValue)
                                .font(.caption)
                                .foregroundColor(.white)

                            Text("\(hour.temperature)°")
                                .font(.caption)
                                .foregroundColor(.white)
                                .frame(width: 30, alignment: .trailing)
                        }
                    }
                }
            }
            .padding()
        }
    }
}

struct LargeWidgetView: View {
    let weather: SimpleWeather

    var body: some View {
        ZStack {
            ContainerRelativeShape()
                .fill(
                    LinearGradient(
                        colors: gradientColors(for: weather.icon),
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )

            VStack(spacing: 15) {
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(weather.location)
                            .font(.title2)
                            .fontWeight(.semibold)
                            .foregroundColor(.white)

                        Text(weather.condition)
                            .font(.subheadline)
                            .foregroundColor(.white.opacity(0.8))
                    }

                    Spacer()

                    VStack(alignment: .trailing) {
                        Image(systemName: weather.icon.rawValue)
                            .font(.system(size: 50))
                            .foregroundColor(.white)

                        Text("\(weather.temperature)°")
                            .font(.system(size: 40, weight: .light))
                            .foregroundColor(.white)
                    }
                }

                Divider()
                    .background(Color.white.opacity(0.3))

                HStack(spacing: 15) {
                    ForEach(weather.hourlyForecast.prefix(5)) { hour in
                        VStack(spacing: 6) {
                            Text(hour.hour)
                                .font(.caption2)
                                .foregroundColor(.white.opacity(0.7))

                            Image(systemName: hour.icon.rawValue)
                                .font(.body)
                                .foregroundColor(.white)

                            Text("\(hour.temperature)°")
                                .font(.caption)
                                .fontWeight(.medium)
                                .foregroundColor(.white)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }

                Divider()
                    .background(Color.white.opacity(0.3))

                VStack(spacing: 8) {
                    ForEach(weather.dailyForecast.prefix(4)) { day in
                        HStack {
                            Text(day.day)
                                .font(.caption)
                                .foregroundColor(.white)
                                .frame(width: 60, alignment: .leading)

                            Image(systemName: day.icon.rawValue)
                                .font(.caption)
                                .foregroundColor(.white)
                                .frame(width: 30)

                            Spacer()

                            if day.chanceOfRain > 0 {
                                HStack(spacing: 2) {
                                    Image(systemName: "drop.fill")
                                        .font(.caption2)
                                    Text("\(day.chanceOfRain)%")
                                        .font(.caption2)
                                }
                                .foregroundColor(.cyan)
                                .frame(width: 40)
                            } else {
                                Spacer()
                                    .frame(width: 40)
                            }

                            Text("\(day.high)°")
                                .font(.caption)
                                .foregroundColor(.white)
                                .frame(width: 30, alignment: .trailing)

                            Text("\(day.low)°")
                                .font(.caption)
                                .foregroundColor(.white.opacity(0.6))
                                .frame(width: 30, alignment: .trailing)
                        }
                    }
                }
            }
            .padding()
        }
    }
}

func gradientColors(for icon: WeatherIcon) -> [Color] {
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

struct WeatherWidget: Widget {
    let kind: String = "WeatherWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: WeatherProvider()) { entry in
            WeatherWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Погода")
        .description("Показывает текущую погоду и прогноз")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

#Preview(as: .systemSmall) {
    WeatherWidget()
} timeline: {
    WeatherEntry(date: .now, weather: .placeholder)
}

#Preview(as: .systemMedium) {
    WeatherWidget()
} timeline: {
    WeatherEntry(date: .now, weather: .placeholder)
}

#Preview(as: .systemLarge) {
    WeatherWidget()
} timeline: {
    WeatherEntry(date: .now, weather: .placeholder)
}

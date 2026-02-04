import Foundation
import CoreLocation

class WeatherService {
    static let shared = WeatherService()

    private let apiKey = "YOUR_API_KEY"
    private let baseURL = "https://api.weatherapi.com/v1"

    private init() {}

    func fetchWeather(latitude: Double, longitude: Double) async throws -> SimpleWeather {
        let urlString = "\(baseURL)/forecast.json?key=\(apiKey)&q=\(latitude),\(longitude)&days=5&lang=ru"

        guard let url = URL(string: urlString) else {
            throw WeatherError.invalidURL
        }

        let (data, response) = try await URLSession.shared.data(from: url)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw WeatherError.invalidResponse
        }

        guard httpResponse.statusCode == 200 else {
            if httpResponse.statusCode == 401 || httpResponse.statusCode == 403 {
                return SimpleWeather.placeholder
            }
            throw WeatherError.httpError(httpResponse.statusCode)
        }

        let decoder = JSONDecoder()
        let weatherData = try decoder.decode(WeatherData.self, from: data)

        return convertToSimpleWeather(weatherData)
    }

    func fetchWeather(city: String) async throws -> SimpleWeather {
        let encodedCity = city.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? city
        let urlString = "\(baseURL)/forecast.json?key=\(apiKey)&q=\(encodedCity)&days=5&lang=ru"

        guard let url = URL(string: urlString) else {
            throw WeatherError.invalidURL
        }

        let (data, response) = try await URLSession.shared.data(from: url)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw WeatherError.invalidResponse
        }

        guard httpResponse.statusCode == 200 else {
            if httpResponse.statusCode == 401 || httpResponse.statusCode == 403 {
                return SimpleWeather.placeholder
            }
            throw WeatherError.httpError(httpResponse.statusCode)
        }

        let decoder = JSONDecoder()
        let weatherData = try decoder.decode(WeatherData.self, from: data)

        return convertToSimpleWeather(weatherData)
    }

    private func convertToSimpleWeather(_ data: WeatherData) -> SimpleWeather {
        let isDay = data.current.isDay == 1
        let icon = WeatherIcon.fromCode(data.current.condition.code, isDay: isDay)

        var hourlyItems: [SimpleWeather.HourlyItem] = []
        if let today = data.forecast.forecastday.first {
            let calendar = Calendar.current
            let currentHour = calendar.component(.hour, from: Date())

            for hour in today.hour {
                if let hourDate = parseHourTime(hour.time) {
                    let hourComponent = calendar.component(.hour, from: hourDate)
                    if hourComponent >= currentHour {
                        let hourString = hourComponent == currentHour ? "Сейчас" : String(format: "%02d:00", hourComponent)
                        let hourIcon = WeatherIcon.fromCode(hour.condition.code, isDay: hour.isDay == 1)
                        hourlyItems.append(SimpleWeather.HourlyItem(
                            hour: hourString,
                            temperature: Int(hour.tempC),
                            icon: hourIcon,
                            chanceOfRain: hour.chanceOfRain
                        ))
                    }
                }
            }
        }

        if hourlyItems.count < 6, data.forecast.forecastday.count > 1 {
            let tomorrow = data.forecast.forecastday[1]
            for hour in tomorrow.hour.prefix(6 - hourlyItems.count) {
                if let hourDate = parseHourTime(hour.time) {
                    let hourComponent = Calendar.current.component(.hour, from: hourDate)
                    let hourString = String(format: "%02d:00", hourComponent)
                    let hourIcon = WeatherIcon.fromCode(hour.condition.code, isDay: hour.isDay == 1)
                    hourlyItems.append(SimpleWeather.HourlyItem(
                        hour: hourString,
                        temperature: Int(hour.tempC),
                        icon: hourIcon,
                        chanceOfRain: hour.chanceOfRain
                    ))
                }
            }
        }

        var dailyItems: [SimpleWeather.DailyItem] = []
        let dayNames = ["Сегодня", "Завтра"]
        let weekDays = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"]

        for (index, day) in data.forecast.forecastday.enumerated() {
            let dayName: String
            if index < dayNames.count {
                dayName = dayNames[index]
            } else if let date = parseDate(day.date) {
                let weekday = Calendar.current.component(.weekday, from: date)
                dayName = weekDays[weekday - 1]
            } else {
                dayName = day.date
            }

            let dayIcon = WeatherIcon.fromCode(day.day.condition.code, isDay: true)
            dailyItems.append(SimpleWeather.DailyItem(
                day: dayName,
                high: Int(day.day.maxtempC),
                low: Int(day.day.mintempC),
                icon: dayIcon,
                chanceOfRain: day.day.dailyChanceOfRain
            ))
        }

        return SimpleWeather(
            temperature: Int(data.current.tempC),
            condition: translateCondition(data.current.condition.text),
            icon: icon,
            location: data.location.name,
            humidity: data.current.humidity,
            windSpeed: Int(data.current.windKph),
            feelsLike: Int(data.current.feelslikeC),
            hourlyForecast: Array(hourlyItems.prefix(8)),
            dailyForecast: dailyItems
        )
    }

    private func parseHourTime(_ timeString: String) -> Date? {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd HH:mm"
        // Use POSIX locale for consistent parsing regardless of user's locale settings
        formatter.locale = Locale(identifier: "en_US_POSIX")
        // Use UTC timezone for consistent parsing; display code handles local conversion
        formatter.timeZone = TimeZone(identifier: "UTC")
        return formatter.date(from: timeString)
    }

    private func parseDate(_ dateString: String) -> Date? {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        // Use POSIX locale for consistent parsing regardless of user's locale settings
        formatter.locale = Locale(identifier: "en_US_POSIX")
        // Use UTC timezone for consistent parsing
        formatter.timeZone = TimeZone(identifier: "UTC")
        return formatter.date(from: dateString)
    }

    private func translateCondition(_ condition: String) -> String {
        let translations: [String: String] = [
            "Sunny": "Солнечно",
            "Clear": "Ясно",
            "Partly cloudy": "Переменная облачность",
            "Cloudy": "Облачно",
            "Overcast": "Пасмурно",
            "Mist": "Туман",
            "Patchy rain possible": "Возможен дождь",
            "Patchy snow possible": "Возможен снег",
            "Patchy sleet possible": "Возможен мокрый снег",
            "Patchy freezing drizzle possible": "Возможна морось",
            "Thundery outbreaks possible": "Возможна гроза",
            "Blowing snow": "Метель",
            "Blizzard": "Буран",
            "Fog": "Туман",
            "Freezing fog": "Изморозь",
            "Patchy light drizzle": "Лёгкая морось",
            "Light drizzle": "Морось",
            "Freezing drizzle": "Ледяная морось",
            "Heavy freezing drizzle": "Сильная ледяная морось",
            "Patchy light rain": "Небольшой дождь",
            "Light rain": "Лёгкий дождь",
            "Moderate rain at times": "Умеренный дождь",
            "Moderate rain": "Умеренный дождь",
            "Heavy rain at times": "Временами сильный дождь",
            "Heavy rain": "Сильный дождь",
            "Light freezing rain": "Лёгкий ледяной дождь",
            "Moderate or heavy freezing rain": "Ледяной дождь",
            "Light sleet": "Лёгкий мокрый снег",
            "Moderate or heavy sleet": "Мокрый снег",
            "Patchy light snow": "Небольшой снег",
            "Light snow": "Лёгкий снег",
            "Patchy moderate snow": "Умеренный снег",
            "Moderate snow": "Снег",
            "Patchy heavy snow": "Сильный снег",
            "Heavy snow": "Снегопад",
            "Ice pellets": "Град",
            "Light rain shower": "Лёгкий ливень",
            "Moderate or heavy rain shower": "Ливень",
            "Torrential rain shower": "Проливной дождь",
            "Light sleet showers": "Мокрый снег",
            "Moderate or heavy sleet showers": "Сильный мокрый снег",
            "Light snow showers": "Снег",
            "Moderate or heavy snow showers": "Снегопад",
            "Patchy light rain with thunder": "Дождь с грозой",
            "Moderate or heavy rain with thunder": "Гроза",
            "Patchy light snow with thunder": "Снег с грозой",
            "Moderate or heavy snow with thunder": "Снежная буря"
        ]
        return translations[condition] ?? condition
    }
}

enum WeatherError: Error, LocalizedError {
    case invalidURL
    case invalidResponse
    case httpError(Int)
    case decodingError
    case locationNotFound

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Неверный URL запроса"
        case .invalidResponse:
            return "Неверный ответ сервера"
        case .httpError(let code):
            return "Ошибка HTTP: \(code)"
        case .decodingError:
            return "Ошибка декодирования данных"
        case .locationNotFound:
            return "Местоположение не найдено"
        }
    }
}

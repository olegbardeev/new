import Foundation

struct WeatherData: Codable {
    let location: Location
    let current: CurrentWeather
    let forecast: Forecast
}

struct Location: Codable {
    let name: String
    let region: String
    let country: String
    let localtime: String
}

struct CurrentWeather: Codable {
    let tempC: Double
    let tempF: Double
    let isDay: Int
    let condition: WeatherCondition
    let windKph: Double
    let humidity: Int
    let feelslikeC: Double
    let uv: Double

    enum CodingKeys: String, CodingKey {
        case tempC = "temp_c"
        case tempF = "temp_f"
        case isDay = "is_day"
        case condition
        case windKph = "wind_kph"
        case humidity
        case feelslikeC = "feelslike_c"
        case uv
    }
}

struct WeatherCondition: Codable {
    let text: String
    let icon: String
    let code: Int
}

struct Forecast: Codable {
    let forecastday: [ForecastDay]
}

struct ForecastDay: Codable {
    let date: String
    let day: DayWeather
    let hour: [HourWeather]
}

struct DayWeather: Codable {
    let maxtempC: Double
    let mintempC: Double
    let avgtempC: Double
    let condition: WeatherCondition
    let dailyChanceOfRain: Int

    enum CodingKeys: String, CodingKey {
        case maxtempC = "maxtemp_c"
        case mintempC = "mintemp_c"
        case avgtempC = "avgtemp_c"
        case condition
        case dailyChanceOfRain = "daily_chance_of_rain"
    }
}

struct HourWeather: Codable, Identifiable {
    var id: String { time }
    let time: String
    let tempC: Double
    let isDay: Int
    let condition: WeatherCondition
    let chanceOfRain: Int

    enum CodingKeys: String, CodingKey {
        case time
        case tempC = "temp_c"
        case isDay = "is_day"
        case condition
        case chanceOfRain = "chance_of_rain"
    }
}

enum WeatherIcon: String {
    case sunny = "sun.max.fill"
    case partlyCloudy = "cloud.sun.fill"
    case cloudy = "cloud.fill"
    case rain = "cloud.rain.fill"
    case heavyRain = "cloud.heavyrain.fill"
    case thunderstorm = "cloud.bolt.rain.fill"
    case snow = "cloud.snow.fill"
    case fog = "cloud.fog.fill"
    case night = "moon.stars.fill"
    case nightCloudy = "cloud.moon.fill"
    case nightRain = "cloud.moon.rain.fill"

    static func fromCode(_ code: Int, isDay: Bool) -> WeatherIcon {
        switch code {
        case 1000:
            return isDay ? .sunny : .night
        case 1003:
            return isDay ? .partlyCloudy : .nightCloudy
        case 1006, 1009:
            return .cloudy
        case 1030, 1135, 1147:
            return .fog
        case 1063, 1150, 1153, 1180, 1183, 1186, 1189:
            return isDay ? .rain : .nightRain
        case 1192, 1195, 1240, 1243, 1246:
            return .heavyRain
        case 1087, 1273, 1276, 1279, 1282:
            return .thunderstorm
        case 1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264:
            return .snow
        default:
            return isDay ? .partlyCloudy : .nightCloudy
        }
    }
}

struct SimpleWeather {
    let temperature: Int
    let condition: String
    let icon: WeatherIcon
    let location: String
    let humidity: Int
    let windSpeed: Int
    let feelsLike: Int
    let hourlyForecast: [HourlyItem]
    let dailyForecast: [DailyItem]

    struct HourlyItem: Identifiable {
        let id = UUID()
        let hour: String
        let temperature: Int
        let icon: WeatherIcon
        let chanceOfRain: Int
    }

    struct DailyItem: Identifiable {
        let id = UUID()
        let day: String
        let high: Int
        let low: Int
        let icon: WeatherIcon
        let chanceOfRain: Int
    }

    static var placeholder: SimpleWeather {
        SimpleWeather(
            temperature: 22,
            condition: "Солнечно",
            icon: .sunny,
            location: "Москва",
            humidity: 45,
            windSpeed: 12,
            feelsLike: 24,
            hourlyForecast: [
                HourlyItem(hour: "Сейчас", temperature: 22, icon: .sunny, chanceOfRain: 0),
                HourlyItem(hour: "13:00", temperature: 24, icon: .sunny, chanceOfRain: 0),
                HourlyItem(hour: "14:00", temperature: 25, icon: .partlyCloudy, chanceOfRain: 10),
                HourlyItem(hour: "15:00", temperature: 25, icon: .partlyCloudy, chanceOfRain: 15),
                HourlyItem(hour: "16:00", temperature: 24, icon: .cloudy, chanceOfRain: 20),
                HourlyItem(hour: "17:00", temperature: 23, icon: .cloudy, chanceOfRain: 30),
            ],
            dailyForecast: [
                DailyItem(day: "Сегодня", high: 25, low: 18, icon: .sunny, chanceOfRain: 10),
                DailyItem(day: "Завтра", high: 23, low: 16, icon: .partlyCloudy, chanceOfRain: 20),
                DailyItem(day: "Ср", high: 21, low: 15, icon: .rain, chanceOfRain: 60),
                DailyItem(day: "Чт", high: 19, low: 14, icon: .rain, chanceOfRain: 80),
                DailyItem(day: "Пт", high: 22, low: 15, icon: .partlyCloudy, chanceOfRain: 25),
            ]
        )
    }
}

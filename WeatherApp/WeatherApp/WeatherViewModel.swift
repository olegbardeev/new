import Foundation
import CoreLocation
import Combine

@MainActor
class WeatherViewModel: ObservableObject {
    @Published var weather: SimpleWeather = .placeholder
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var searchCity = ""

    private let weatherService = WeatherService.shared
    private let locationManager = LocationManager()
    private var cancellables = Set<AnyCancellable>()

    init() {
        setupLocationObserver()
    }

    private func setupLocationObserver() {
        locationManager.$location
            .compactMap { $0 }
            .first()
            .sink { [weak self] location in
                Task {
                    await self?.fetchWeather(
                        latitude: location.coordinate.latitude,
                        longitude: location.coordinate.longitude
                    )
                }
            }
            .store(in: &cancellables)

        locationManager.$locationError
            .compactMap { $0 }
            .sink { [weak self] error in
                self?.errorMessage = error.localizedDescription
                Task {
                    await self?.fetchWeather(city: "Moscow")
                }
            }
            .store(in: &cancellables)
    }

    func requestLocationAndFetch() {
        isLoading = true
        errorMessage = nil
        locationManager.requestLocation()
    }

    func fetchWeather(latitude: Double, longitude: Double) async {
        isLoading = true
        errorMessage = nil

        do {
            weather = try await weatherService.fetchWeather(latitude: latitude, longitude: longitude)
        } catch {
            errorMessage = error.localizedDescription
            weather = .placeholder
        }

        isLoading = false
    }

    func fetchWeather(city: String) async {
        guard !city.isEmpty else { return }

        isLoading = true
        errorMessage = nil

        do {
            weather = try await weatherService.fetchWeather(city: city)
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func searchWeather() async {
        await fetchWeather(city: searchCity)
    }

    func refresh() async {
        if let location = locationManager.location {
            await fetchWeather(
                latitude: location.coordinate.latitude,
                longitude: location.coordinate.longitude
            )
        } else {
            await fetchWeather(city: weather.location)
        }
    }
}

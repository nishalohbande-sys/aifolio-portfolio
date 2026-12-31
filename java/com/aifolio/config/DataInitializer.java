package com.aifolio.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import com.aifolio.service.PortfolioService;

@Component
public class DataInitializer implements ApplicationRunner {
	private final PortfolioService service;

	public DataInitializer(PortfolioService service) {
		this.service = service;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (service.isEmptyPortfolio()) {
			service.seedInitialPortfolio();
		}
	}
}

package com.aifolio.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	UserDetailsService users(@Value("${app.admin.username}") String u, @Value("${app.admin.password}") String p,
			PasswordEncoder e) {
		return new InMemoryUserDetailsManager(User.withUsername(u).password(e.encode(p)).roles("ADMIN").build());
	}

	@Bean
	SecurityFilterChain filter(HttpSecurity http) throws Exception {
		return http
				.headers(h -> h.frameOptions(f -> f.sameOrigin()))
				.authorizeHttpRequests(a -> a
						.requestMatchers("/admin/login", "/admin/login-page", "/css/**", "/js/**", "/images/**",
								"/uploads/**", "/", "/portfolio", "/api/public/**")
						.permitAll()
						.requestMatchers("/admin/**", "/api/admin/**").hasRole("ADMIN")
						.anyRequest().permitAll())
				.formLogin(f -> f.loginPage("/admin/login-page").loginProcessingUrl("/admin/login")
						.defaultSuccessUrl("/admin", true).failureUrl("/admin/login-page?error").permitAll())
				.logout(l -> l.logoutUrl("/admin/logout").logoutSuccessUrl("/admin/login-page?logout"))
				.build();
	}
}

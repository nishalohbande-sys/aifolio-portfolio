package com.aifolio.model;

import jakarta.persistence.*;

@Entity
public class PortfolioProfile {
	@Id
	private Long id = 1L;
	private String fullName = "Alex Chen";
	private String headline = "AI Product Designer & Java Developer";
	private String location = "Pune, India";
	private String email = "hello@aifolio.dev";
	private String phone = "";
	private String linkedinUrl = "";
	private String githubUrl = "";
	private String websiteUrl = "";
	private String profileImage = "";
	private String availability = "Available for opportunities";
	private String template = "midnight-purple";
	private String ctaText = "See Portfolio";
	private String ctaUrl = "#projects";
	private Boolean published = true;

	@Lob
	@Column(columnDefinition = "LONGTEXT")
	private String summary;

	@Lob
	@Column(columnDefinition = "LONGTEXT")
	private String about;

	public Long getId() {
		return id;
	}

	public void setId(Long v) {
		id = v;
	}

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String v) {
		fullName = v;
	}

	public String getHeadline() {
		return headline;
	}

	public void setHeadline(String v) {
		headline = v;
	}

	public String getLocation() {
		return location;
	}

	public void setLocation(String v) {
		location = v;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String v) {
		email = v;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String v) {
		phone = v;
	}

	public String getLinkedinUrl() {
		return linkedinUrl;
	}

	public void setLinkedinUrl(String v) {
		linkedinUrl = v;
	}

	public String getGithubUrl() {
		return githubUrl;
	}

	public void setGithubUrl(String v) {
		githubUrl = v;
	}

	public String getWebsiteUrl() {
		return websiteUrl;
	}

	public void setWebsiteUrl(String v) {
		websiteUrl = v;
	}

	public String getProfileImage() {
		return profileImage;
	}

	public void setProfileImage(String v) {
		profileImage = v;
	}

	public String getAvailability() {
		return availability;
	}

	public void setAvailability(String v) {
		availability = v;
	}

	public String getTemplate() {
		return template != null && !template.isBlank() ? template : "midnight-purple";
	}

	public void setTemplate(String v) {
		template = v;
	}

	public String getCtaText() {
		return ctaText != null && !ctaText.isBlank() ? ctaText : "See Portfolio";
	}

	public void setCtaText(String v) {
		ctaText = v;
	}

	public String getCtaUrl() {
		return ctaUrl != null && !ctaUrl.isBlank() ? ctaUrl : "#projects";
	}

	public void setCtaUrl(String v) {
		ctaUrl = v;
	}

	public Boolean getPublished() {
		return published != null ? published : Boolean.TRUE;
	}

	public void setPublished(Boolean v) {
		published = v;
	}

	public String getSummary() {
		return summary;
	}

	public void setSummary(String v) {
		summary = v;
	}

	public String getAbout() {
		return about;
	}

	public void setAbout(String v) {
		about = v;
	}
}

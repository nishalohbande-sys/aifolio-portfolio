package com.aifolio.model;

import jakarta.persistence.*;

@Entity
@Table(name = "portfolio_item")
public class PortfolioItem {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	@Column(nullable = false)
	private String section;
	private String title, subtitle, startDate, endDate, imageUrl, linkUrl, secondaryUrl;
	@Column(length = 8000)
	private String description;
	@Column(length = 3000)
	private String tags;
	private Integer displayOrder = 0;
	private Boolean featured = false;
	private String badgeColor = "#a855f7";

	public Long getId() {
		return id;
	}

	public void setId(Long v) {
		id = v;
	}

	public String getSection() {
		return section;
	}

	public void setSection(String v) {
		section = v;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String v) {
		title = v;
	}

	public String getSubtitle() {
		return subtitle;
	}

	public void setSubtitle(String v) {
		subtitle = v;
	}

	public String getStartDate() {
		return startDate;
	}

	public void setStartDate(String v) {
		startDate = v;
	}

	public String getEndDate() {
		return endDate;
	}

	public void setEndDate(String v) {
		endDate = v;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String v) {
		imageUrl = v;
	}

	public String getLinkUrl() {
		return linkUrl;
	}

	public void setLinkUrl(String v) {
		linkUrl = v;
	}

	public String getSecondaryUrl() {
		return secondaryUrl;
	}

	public void setSecondaryUrl(String v) {
		secondaryUrl = v;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String v) {
		description = v;
	}

	public String getTags() {
		return tags;
	}

	public void setTags(String v) {
		tags = v;
	}

	public Integer getDisplayOrder() {
		return displayOrder != null ? displayOrder : 0;
	}

	public void setDisplayOrder(Integer v) {
		displayOrder = v;
	}

	public Boolean getFeatured() {
		return featured != null ? featured : Boolean.FALSE;
	}

	public void setFeatured(Boolean v) {
		featured = v;
	}

	public String getBadgeColor() {
		return badgeColor != null && !badgeColor.isBlank() ? badgeColor : "#a855f7";
	}

	public void setBadgeColor(String v) {
		badgeColor = v;
	}
}

package com.aifolio.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.aifolio.model.*;
import com.aifolio.repository.*;

@Service
public class PortfolioService {
	private final PortfolioProfileRepository profiles;
	private final PortfolioItemRepository items;

	public PortfolioService(PortfolioProfileRepository p, PortfolioItemRepository i) {
		profiles = p;
		items = i;
	}

	public PortfolioProfile profile() {
		return profiles.findById(1L).orElseGet(() -> profiles.save(defaultProfile()));
	}

	@Transactional
	public PortfolioProfile saveProfile(PortfolioProfile p) {
		PortfolioProfile existing = profiles.findById(1L).orElseGet(PortfolioProfile::new);
		existing.setId(1L);
		if (p.getFullName() != null) existing.setFullName(p.getFullName());
		if (p.getHeadline() != null) existing.setHeadline(p.getHeadline());
		if (p.getLocation() != null) existing.setLocation(p.getLocation());
		if (p.getEmail() != null) existing.setEmail(p.getEmail());
		if (p.getPhone() != null) existing.setPhone(p.getPhone());
		if (p.getLinkedinUrl() != null) existing.setLinkedinUrl(p.getLinkedinUrl());
		if (p.getGithubUrl() != null) existing.setGithubUrl(p.getGithubUrl());
		if (p.getWebsiteUrl() != null) existing.setWebsiteUrl(p.getWebsiteUrl());
		if (p.getProfileImage() != null) existing.setProfileImage(p.getProfileImage());
		if (p.getAvailability() != null) existing.setAvailability(p.getAvailability());
		if (p.getTemplate() != null && !p.getTemplate().isBlank()) existing.setTemplate(p.getTemplate());
		if (p.getCtaText() != null) existing.setCtaText(p.getCtaText());
		if (p.getCtaUrl() != null) existing.setCtaUrl(p.getCtaUrl());
		if (p.getPublished() != null) existing.setPublished(p.getPublished());
		if (p.getSummary() != null) existing.setSummary(p.getSummary());
		if (p.getAbout() != null) existing.setAbout(p.getAbout());
		return profiles.save(existing);
	}

	@Transactional
	public PortfolioProfile publish() {
		PortfolioProfile existing = profile();
		existing.setPublished(true);
		return profiles.save(existing);
	}

	public List<PortfolioItem> list(String section) {
		return items.findBySectionOrderByDisplayOrderAscIdAsc(section);
	}

	@Transactional
	public PortfolioItem save(String section, PortfolioItem p) {
		p.setSection(section);
		if (p.getDisplayOrder() == null) {
			p.setDisplayOrder(items.findBySectionOrderByDisplayOrderAscIdAsc(section).size());
		}
		if (p.getFeatured() == null) {
			p.setFeatured(false);
		}
		return items.save(p);
	}

	@Transactional
	public PortfolioItem update(Long id, PortfolioItem p) {
		PortfolioItem x = items.findById(id).orElseThrow();
		x.setTitle(p.getTitle());
		x.setSubtitle(p.getSubtitle());
		x.setStartDate(p.getStartDate());
		x.setEndDate(p.getEndDate());
		x.setDescription(p.getDescription());
		x.setTags(p.getTags());
		x.setImageUrl(p.getImageUrl());
		x.setLinkUrl(p.getLinkUrl());
		x.setSecondaryUrl(p.getSecondaryUrl());
		if (p.getDisplayOrder() != null) x.setDisplayOrder(p.getDisplayOrder());
		if (p.getFeatured() != null) x.setFeatured(p.getFeatured());
		if (p.getBadgeColor() != null) x.setBadgeColor(p.getBadgeColor());
		return x;
	}

	@Transactional
	public PortfolioItem toggleFeatured(Long id) {
		PortfolioItem x = items.findById(id).orElseThrow();
		x.setFeatured(!Boolean.TRUE.equals(x.getFeatured()));
		return x;
	}

	@Transactional
	public List<PortfolioItem> reorder(String section, List<Long> orderedIds) {
		List<PortfolioItem> sectionItems = items.findBySectionOrderByDisplayOrderAscIdAsc(section);
		for (int i = 0; i < orderedIds.size(); i++) {
			Long id = orderedIds.get(i);
			for (PortfolioItem item : sectionItems) {
				if (item.getId().equals(id)) {
					item.setDisplayOrder(i);
					break;
				}
			}
		}
		items.saveAll(sectionItems);
		return items.findBySectionOrderByDisplayOrderAscIdAsc(section);
	}

	public void delete(Long id) {
		items.deleteById(id);
	}

	public boolean isEmptyPortfolio() {
		return profiles.count() == 0 && items.count() == 0;
	}

	@Transactional
	public void seedInitialPortfolio() {
		PortfolioProfile p = defaultProfile();
		profiles.save(p);

		save("experience", buildItem("experience", "Senior Product Designer", "AIFolio Labs · Remote",
				"Aug 2023", "Present",
				"Leading design systems, AI-assisted portfolio workflows, and end-to-end product experiences across web and mobile surfaces.",
				"Product Design,Design Systems,AI UX", 0, true, "#a855f7", ""));

		save("experience", buildItem("experience", "Full Stack Java Developer", "CloudCraft Systems · Pune",
				"Jun 2021", "Jul 2023",
				"Built scalable Spring Boot APIs, dynamic JSP dashboards, and MySQL-backed SaaS tools serving 20K+ active monthly users.",
				"Java 21,Spring Boot,MySQL", 1, false, "#8b5cf6", ""));

		save("experience", buildItem("experience", "UI/UX & Frontend Intern", "Nova Studio · Bengaluru",
				"Jan 2020", "May 2021",
				"Designed interactive dashboards, responsive landing pages, and reusable component libraries for early-stage startups.",
				"CSS3,JavaScript,Figma", 2, false, "#c084fc", ""));

		save("projects", buildItem("projects", "AIFolio Studio", "Portfolio Builder",
				"2024", "2025",
				"Dynamic dark-purple portfolio CMS with live split-screen preview, drag-and-drop skill tags, and multi-template themes.",
				"Spring Boot,JSP,MySQL", 0, true, "#a855f7", "https://github.com"));

		save("projects", buildItem("projects", "Design System Kit", "UI Architecture",
				"2024", "2024",
				"Accessible dark-mode component kit with tokens, glass cards, interactive modals, and responsive grid primitives.",
				"UI System,CSS,Design", 1, true, "#f43f5e", "https://github.com"));

		save("projects", buildItem("projects", "Pulse Analytics", "SaaS Dashboard",
				"2023", "2024",
				"Real-time metrics portal tracking user engagement, funnel retention, and product experiments with clean exports.",
				"Analytics,REST API,Java", 2, false, "#38bdf8", "https://github.com"));

		save("projects", buildItem("projects", "EduTrack Portal", "Web Platform",
				"2023", "2023",
				"Role-based school and attendance management suite with automated reporting and parent notifications.",
				"Java,Hibernate,JSP", 3, false, "#22c55e", "https://github.com"));

		String[] skills = {
				"AI Product Design", "Java 21", "Spring Boot", "JSP & JSTL",
				"Product Building", "MySQL", "JavaScript", "CSS3",
				"REST APIs", "Design Systems", "UI/UX", "Git & Maven"
		};
		for (int i = 0; i < skills.length; i++) {
			save("skills", buildItem("skills", skills[i], "Core Skill", "", "", "", "", i, i < 4, "#a855f7", ""));
		}

		save("education", buildItem("education", "B.Tech in Computer Science", "Pune University",
				"2017", "2021",
				"Graduated with First Class Distinction. Focused on software engineering, databases, and human-computer interaction.",
				"Computer Science,GPA 8.9", 0, false, "#a855f7", ""));

		save("certificates", buildItem("certificates", "Oracle Certified Java Programmer", "Oracle",
				"2023", "",
				"Verified proficiency in core Java, OOP design, collections, streams, and modern Java SE 17/21 features.",
				"Java,Backend", 0, true, "#8b5cf6", ""));
	}

	private PortfolioProfile defaultProfile() {
		PortfolioProfile p = new PortfolioProfile();
		p.setId(1L);
		p.setFullName("Alex Chen");
		p.setHeadline("AI Product Designer");
		p.setLocation("Pune, India");
		p.setEmail("alex@aifolio.dev");
		p.setPhone("+91 98765 43210");
		p.setLinkedinUrl("https://linkedin.com");
		p.setGithubUrl("https://github.com");
		p.setAvailability("Available for opportunities");
		p.setTemplate("midnight-purple");
		p.setCtaText("See Portfolio");
		p.setCtaUrl("#projects");
		p.setPublished(true);
		p.setSummary("Crafting intelligent digital products, sleek dark-mode interfaces, and full-stack web experiences powered by Java, Spring Boot, and modern UI design.");
		p.setAbout("I bridge product design and full-stack engineering to ship interfaces that look crisp, feel instantaneous, and scale cleanly. Always exploring AI-assisted workflows and design systems.");
		return p;
	}

	private PortfolioItem buildItem(String section, String title, String subtitle, String start, String end,
			String description, String tags, int order, boolean featured, String color, String link) {
		PortfolioItem x = new PortfolioItem();
		x.setSection(section);
		x.setTitle(title);
		x.setSubtitle(subtitle);
		x.setStartDate(start);
		x.setEndDate(end);
		x.setDescription(description);
		x.setTags(tags);
		x.setDisplayOrder(order);
		x.setFeatured(featured);
		x.setBadgeColor(color);
		x.setLinkUrl(link);
		return x;
	}
}

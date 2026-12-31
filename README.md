# AIFolio — Dynamic JSP + Java Portfolio Builder

A dark-purple split-screen portfolio CMS built with **Java 21, Spring Boot 3.4, JSP/JSTL, Spring Security, JPA/Hibernate, and MySQL**, plus a **static GitHub Pages export** in `docs/`.

## Features
- Split-screen **AIFolio Studio Dashboard** (`/admin`):
  - **Summary** card with rich-text formatting toolbar (`B`, `I`, `U`, link, code, lists) and instant live preview
  - **Experience**, **Projects** (with `★` featured toggle & color dot badges), **Education**, and **Certificates** CRUD modals
  - **Skills** drag-and-drop tag reordering persisted directly to MySQL
  - **Templates** tab with 4 live color themes (`Midnight Purple`, `Obsidian Blue`, `Emerald Cyber`, `Rose Noir`)
  - **Settings** tab for profile details, social links, hero CTA, and portrait upload
  - **Draft Preview**, **Live Preview** (Desktop / Mobile toggle), **Publish**, and floating `? Help` guide
- Responsive **Public Portfolio** (`/`) with glowing hero portrait, experience timeline, project carousel, skill pills, education, certificates, and contact cards.
- **Static GitHub Pages build** in `docs/` (`docs/index.html` + `docs/data/portfolio.json`).

## Run Locally
1. Install JDK 21, Maven, and MySQL 8+.
2. Copy `src/main/resources/application-example.properties` to `src/main/resources/application-local.properties` (git-ignored) and set your MySQL password.
3. Run `com.aifolio.AiFolioApplication` from STS/Eclipse (or `mvn spring-boot:run`).
4. Open:
   - Public Portfolio: `http://localhost:8080/`
   - Admin Dashboard: `http://localhost:8080/admin/login-page`

Default demo login (override via `ADMIN_USERNAME` / `ADMIN_PASSWORD`): `admin` / `ChangeMe@123`.

## Host Static Portfolio Live on GitHub Pages (Free)
1. Push this repo to GitHub.
2. Go to **Repository → Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, select branch **`main`** and folder **`/docs`**, then click **Save**.
4. Your portfolio will go live at `https://<username>.github.io/<repo-name>/`.
5. Edit `docs/data/portfolio.json` anytime to update your live GitHub Pages content.

## Deploy Full Java + MySQL App (Render / Railway / Docker)
A `Dockerfile` is included in the project root. Set these environment variables on your host:
- `DB_URL` — JDBC MySQL connection URL
- `DB_USERNAME` — MySQL username
- `DB_PASSWORD` — MySQL password
- `ADMIN_USERNAME` — Admin username
- `ADMIN_PASSWORD` — Strong admin password

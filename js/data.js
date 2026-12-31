function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return "#";
  if (value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//"))) return value;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return parsed.toString();
    }
    return "#";
  } catch {
    return "#";
  }
}

fetch("data.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading data.json`);
    }
    return response.json();
  })
  .then((data) => {
    const { resumeUrl, skills, skillGroups, socialLinks, career, education, projects, testimonials } =
      data;

    // Set resume link dynamically
    const resumeEl = document.getElementById("resume");
    if (resumeEl && resumeUrl) resumeEl.href = safeUrl(resumeUrl);

    // Render Skills
    function renderSkills(skills) {
      const skillsList = document.querySelector(".skill-bars-fat");
      if (!skillsList) return;
      skillsList.innerHTML = "";
      const fragment = document.createDocumentFragment();
      skills.forEach((skill) => {
        const pct = Math.min(100, Math.max(0, Math.round(Number(skill.percentage) || 0)));
        const li = document.createElement("li");
        li.innerHTML = `
          <div class="progress percent${pct}"></div>
          <strong>${escapeHtml(skill.name)}</strong>
        `;
        fragment.appendChild(li);
      });
      skillsList.appendChild(fragment);
    }

    // Render grouped skill list
    function renderSkillGroups(groups) {
      const container = document.querySelector(".skill-groups");
      if (!container || !groups || !groups.length) return;
      container.innerHTML = groups
        .map((g) => `<p><strong>${escapeHtml(g.group)}:</strong> ${(g.items || []).map(escapeHtml).join(", ")}</p>`)
        .join("");
    }

    // Render Social Links
    function renderSocialLinks(links) {
      const heroSocial = document.querySelector(".s-hero__content-social");
      const footerSocial = document.querySelector(".s-footer__social");
      if (heroSocial) heroSocial.innerHTML = "";
      if (footerSocial) footerSocial.innerHTML = "";
      links.forEach((link) => {
        const url = escapeHtml(safeUrl(link.url));
        const platform = escapeHtml(link.platform);
        const icon = String(link.icon || "").replace(/[^a-z0-9-]/gi, "");
        if (heroSocial) {
          heroSocial.innerHTML += `
            <a href="${url}" rel="noopener noreferrer" aria-label="${platform} link"><i class="fab fa-${icon}" aria-hidden="true"></i></a>
          `;
        }
        if (footerSocial) {
          footerSocial.innerHTML += `
            <li>
              <a href="${url}" rel="noopener noreferrer" aria-label="${platform} link"><i class="fab fa-${icon}" aria-hidden="true"></i></a>
            </li>
          `;
        }
      });
    }

    // Render Career
    function renderCareer(career) {
      const careerSection = document.querySelectorAll(
        ".s-experience__section .column.large-9"
      )[0];
      if (!careerSection) return;
      careerSection.innerHTML = "";
      career.forEach((job) => {
        careerSection.innerHTML += `
          <div class="experience-block">
            <div class="experience-block__header">
              <h4 class="h3">${escapeHtml(job.company)}</h4>
              <p class="experience-block__header-meta">
                <span>${escapeHtml(job.position)}</span>
                <span class="experience-block__header-date">
                  ${escapeHtml(job.startDate)} - ${escapeHtml(job.endDate)}
                </span>
              </p>
            </div>
            <p>
              ${escapeHtml(job.description)}
            </p>
          </div>
        `;
      });
    }

    // Render Education (only once, with all entries)
    function renderEducation(education) {
      const experienceSection = document.querySelector(".s-experience");
      if (!experienceSection) return;
      // Remove previous education sections if any
      experienceSection
        .querySelectorAll(".education-section")
        .forEach((e) => e.remove());
      const eduSection = document.createElement("div");
      eduSection.className = "target-section education-section";
      eduSection.innerHTML = `
        <div class="row s-experience__section">
          <div class="column large-3 tab-12">
            <h3 class="section-header-allcaps">Education</h3>
          </div>
          <div class="column large-9 tab-12" id="edu-list"></div>
        </div>
      `;
      experienceSection.appendChild(eduSection);
      const eduList = eduSection.querySelector("#edu-list");
      education.forEach((edu) => {
        const block = document.createElement("div");
        block.className = "experience-block";
        block.innerHTML = `
          <div class="experience-block__header">
            <h4 class="h3">${escapeHtml(edu.institution)}</h4>
            <p class="experience-block__header-meta">
              <span>${escapeHtml(edu.degree)}</span>
              <span class="experience-block__header-date">
                ${escapeHtml(edu.startYear)} - ${escapeHtml(edu.endYear)}
              </span>
            </p>
          </div>
          <p>${escapeHtml(edu.description)}</p>
        `;
        eduList.appendChild(block);
      });
    }

    // Render Projects
    function renderProjects(projects) {
      if (!projects || !projects.length) return;

      // Get projects container
      const projectsContainer = document.querySelector(".folio-list");
      if (!projectsContainer) return;

      // Clear existing content
      projectsContainer.innerHTML = "";

      // Create projects list
      projects.forEach((project) => {
        const safeId = String(project.id || "").replace(/[^a-zA-Z0-9_-]/g, "");
        const safeTitle = escapeHtml(project.title);
        const safeImage = escapeHtml(safeUrl(project.image));
        const safeDesc = escapeHtml(project.description);
        const safeLink = escapeHtml(safeUrl(project.link));

        // Create project item
        const projectItem = document.createElement("div");
        projectItem.className = "column folio-item";

        // Create project thumbnail with link to modal
        projectItem.innerHTML = `
          <a href="#modal-${safeId}" class="folio-item__thumb" aria-label="${safeTitle} project">
            <img src="${safeImage}" alt="${safeTitle}" loading="lazy" decoding="async" />
          </a>
        `;

        // Add to container
        projectsContainer.appendChild(projectItem);

        // Create modal for the project
        const modalContainer = document.createElement("div");
        modalContainer.id = `modal-${safeId}`;
        modalContainer.style.display = "none";

        // Create modal content
        let techStackHtml = "";
        if (project.technologies && project.technologies.length) {
          techStackHtml = project.technologies
            .map((tech) => `<li>${escapeHtml(tech)}</li>`)
            .join("");
        }

        modalContainer.innerHTML = `
          <div class="modal-popup">
            <img src="${safeImage}" alt="${safeTitle}" />
            <div class="modal-popup__desc">
              <h5>${safeTitle}</h5>
              <p>${safeDesc}</p>
              <ul class="modal-popup__cat">
                ${techStackHtml}
              </ul>
            </div>
            <a href="${safeLink}" class="modal-popup__details" target="_blank" rel="noopener noreferrer">Project link</a>
          </div>
        `;

        // Add modal to the document body instead of the projects section
        document.body.appendChild(modalContainer);
      });

      // Initialize lightbox after adding modals
      initProjectModals();
    }

    // Initialize modals for projects
    function initProjectModals() {
      // Wait for DOM to be fully loaded
      setTimeout(() => {
        const folioLinks = document.querySelectorAll(".folio-item a");
        const modals = [];

        folioLinks.forEach(function (link) {
          let modalbox = link.getAttribute("href");
          let escHandler = null;
          let instance = basicLightbox.create(
            document.querySelector(modalbox),
            {
              onShow: function (instance) {
                escHandler = function (evt) {
                  if (evt.key === "Escape") {
                    instance.close();
                  }
                };
                document.addEventListener("keydown", escHandler);
              },
              onClose: function () {
                if (escHandler) {
                  document.removeEventListener("keydown", escHandler);
                  escHandler = null;
                }
              },
            }
          );
          modals.push(instance);
        });

        folioLinks.forEach(function (link, index) {
          link.addEventListener("click", function (e) {
            e.preventDefault();
            modals[index].show();
          });
        });
      }, 300);
    }

    // Render Testimonials
    function renderTestimonials(testimonials) {
      if (!testimonials || !testimonials.length) return;
      
      // Get testimonials container
      const testimonialsWrapper = document.querySelector(".swiper-wrapper");
      if (!testimonialsWrapper) return;
      
      // Clear existing content
      testimonialsWrapper.innerHTML = "";
      
      // Create testimonials slides
      testimonials.forEach((testimonial) => {
        const slide = document.createElement("div");
        slide.className = "testimonial-slider__slide swiper-slide";
        
        slide.innerHTML = `
          <div class="testimonial-slider__author">
            <cite class="testimonial-slider__cite">
              <strong>${testimonial.name}</strong>
              <span>${testimonial.position}</span>
            </cite>
          </div>
          <p>${testimonial.content}</p>
        `;
        
        testimonialsWrapper.appendChild(slide);
      });
      
      // Initialize Swiper after adding slides
      setTimeout(() => {
        if (typeof Swiper !== 'undefined') {
          new Swiper(".testimonial-slider", {
            slidesPerView: 1,
            pagination: {
              el: ".swiper-pagination",
              clickable: true,
            },
            breakpoints: {
              // when window width is >= 400px
              400: {
                slidesPerView: 1,
                spaceBetween: 20
              },
              // when window width is >= 800px
              800: {
                slidesPerView: 1,
                spaceBetween: 32
              }
            }
          });
        }
      }, 300);
    }

    renderSkills(skills);
    renderSocialLinks(socialLinks);
    renderSkillGroups(skillGroups);
    renderCareer(career);
    renderEducation(education);
    renderProjects(projects);
    renderTestimonials(testimonials); // Add this line to render testimonials
  })
  .catch((error) => {
    console.error("Error fetching JSON:", error);
    const portfolioContainer = document.querySelector(".folio-list");
    if (portfolioContainer) {
      const msg = document.createElement("p");
      msg.textContent = "Unable to load portfolio data. Serve this site over HTTP (e.g., npx serve) or visit https://manthanank.dev.";
      portfolioContainer.replaceChildren(msg);
    }
  });

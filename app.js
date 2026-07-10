/* ==========================================================================
   ResumeForge - App Logic
   ========================================================================== */

// Global error handler - surface JS errors visually for debugging
window.onerror = function(msg, src, line, col, err) {
  const div = document.createElement('div');
  div.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#dc2626;color:white;padding:12px 16px;font-family:monospace;font-size:13px;';
  div.innerHTML = `<strong>JS Error:</strong> ${msg}<br><small>${src}:${line}:${col}</small>`;
  document.body && document.body.prepend(div);
  return false;
};

// 1. App State
let resumeData = {
  personal: {
    fullname: '',
    jobtitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    photo: '',
    summary: ''
  },
  experience: [],
  education: [],
  projects: [],
  skills: [],
  languages: [],
  certifications: []
};

let appConfig = {
  currentTemplate: 'plain', // 'plain' or 'modern'
  themeColor: '#2563eb'     // default blue
};

// Supabase Configuration & Client Initialization
const supabaseUrl = 'https://gstqzflhkbwoqrrfcnrt.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdzdHF6Zmxoa2J3b3FycmZjbnJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2MDQ2MDksImV4cCI6MjA5ODE4MDYwOX0.crIzF1R5MmiTQSUMh2jeBB_HRPeuuIUgee3DcmYeHaw';
const supabaseClient = window.supabase ? window.supabase.createClient(supabaseUrl, supabaseKey) : null;

// Auth State
let authState = {
  user: null,
  downloadAfterAuth: false
};

// Unique ID helper
const generateId = () => '_' + Math.random().toString(36).substr(2, 9);

// 2. DOM Elements
const elements = {
  // Head / Actions
  btnLoadSample: document.getElementById('btn-load-sample'),
  btnExport: document.getElementById('btn-export'),
  btnImportFile: document.getElementById('import-file'),
  btnClear: document.getElementById('btn-clear'),

  // Accordion
  accordionItems: document.querySelectorAll('.accordion-item'),

  // Personal Info Form
  inputFullname: document.getElementById('input-fullname'),
  inputJobTitle: document.getElementById('input-jobtitle'),
  inputEmail: document.getElementById('input-email'),
  inputPhone: document.getElementById('input-phone'),
  inputLocation: document.getElementById('input-location'),
  inputWebsite: document.getElementById('input-website'),
  inputLinkedin: document.getElementById('input-linkedin'),
  inputPhoto: document.getElementById('input-photo'),
  photoPreview: document.getElementById('photo-preview-placeholder'),
  btnRemovePhoto: document.getElementById('btn-remove-photo'),
  inputSummary: document.getElementById('input-summary'),

  // Lists Container
  experienceList: document.getElementById('experience-list'),
  educationList: document.getElementById('education-list'),
  projectsList: document.getElementById('projects-list'),
  languagesList: document.getElementById('languages-list'),
  certificationsList: document.getElementById('certifications-list'),

  // Add Item Buttons
  btnAddExperience: document.getElementById('btn-add-experience'),
  btnAddEducation: document.getElementById('btn-add-education'),
  btnAddProject: document.getElementById('btn-add-project'),
  btnAddLanguage: document.getElementById('btn-add-language'),
  btnAddCertification: document.getElementById('btn-add-certification'),

  // Skills
  inputSkillName: document.getElementById('input-skill-name'),
  inputSkillLevel: document.getElementById('input-skill-level'),
  btnAddSkill: document.getElementById('btn-add-skill'),
  skillsList: document.getElementById('skills-list'),

  // Preview Toolbar
  btnTmplPlain: document.getElementById('btn-tmpl-plain'),
  btnTmplModern: document.getElementById('btn-tmpl-modern'),
  colorPickerContainer: document.getElementById('color-picker-container'),
  colorCircles: document.querySelectorAll('.color-circle'),
  btnDownloadPdf: document.getElementById('btn-download-pdf'),

  // Preview Canvas
  previewCanvas: document.getElementById('resume-preview-canvas'),

  // Auth UI Elements
  authStatusContainer: document.getElementById('auth-status-container'),
  authModalOverlay: document.getElementById('auth-modal-overlay'),
  btnCloseAuth: document.getElementById('btn-close-auth'),
  tabSignin: document.getElementById('tab-signin'),
  tabSignup: document.getElementById('tab-signup'),
  formSignin: document.getElementById('auth-signin-form'),
  formSignup: document.getElementById('auth-signup-form'),
  signinEmail: document.getElementById('signin-email'),
  signinPassword: document.getElementById('signin-password'),
  signupEmail: document.getElementById('signup-email'),
  signupPassword: document.getElementById('signup-password'),
  signinError: document.getElementById('signin-error'),
  signinSuccess: document.getElementById('signin-success'),
  signupError: document.getElementById('signup-error'),
  signupSuccess: document.getElementById('signup-success'),
  btnSubmitSignin: document.getElementById('btn-submit-signin'),
  btnSubmitSignup: document.getElementById('btn-submit-signup')
};

// ==========================================================================
// 3. Setup Accordion Interactions
// ==========================================================================
elements.accordionItems.forEach(item => {
  const header = item.querySelector('.accordion-header');
  header.addEventListener('click', () => {
    const isActive = item.classList.contains('active');
    
    // Close all items
    elements.accordionItems.forEach(i => i.classList.remove('active'));
    
    // Open clicked one if it wasn't active
    if (!isActive) {
      item.classList.add('active');
    }
  });
});

// ==========================================================================
// 4. Photo Uploader base64 conversion
// ==========================================================================
elements.inputPhoto.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (file.size > 1024 * 1024) {
    alert('File size exceeds 1MB limit. Please select a smaller photo.');
    elements.inputPhoto.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    const base64String = event.target.result;
    resumeData.personal.photo = base64String;
    updatePhotoPreview();
    renderPreview();
  };
  reader.readAsDataURL(file);
});

elements.btnRemovePhoto.addEventListener('click', () => {
  resumeData.personal.photo = '';
  elements.inputPhoto.value = '';
  updatePhotoPreview();
  renderPreview();
});

function updatePhotoPreview() {
  const photo = resumeData.personal.photo;
  if (photo) {
    elements.photoPreview.innerHTML = `<img src="${photo}" alt="Profile Preview">`;
    elements.btnRemovePhoto.style.display = 'inline-flex';
  } else {
    elements.photoPreview.innerHTML = `<i class="fa-solid fa-camera"></i>`;
    elements.btnRemovePhoto.style.display = 'none';
  }
}

// ==========================================================================
// 5. Personal Details Form Listeners (Live Sync)
// ==========================================================================
const personalFields = ['fullname', 'jobtitle', 'email', 'phone', 'location', 'website', 'linkedin', 'summary'];
personalFields.forEach(field => {
  const inputId = `input-${field}`;
  const element = document.getElementById(inputId);
  if (element) {
    element.addEventListener('input', (e) => {
      resumeData.personal[field] = e.target.value;
      renderPreview();
    });
  }
});

// ==========================================================================
// 6. Dynamic List Section - Work Experience
// ==========================================================================
elements.btnAddExperience.addEventListener('click', () => {
  const item = {
    id: generateId(),
    company: '',
    role: '',
    startDate: '',
    endDate: '',
    current: false,
    description: ''
  };
  resumeData.experience.push(item);
  renderExperienceFormItem(item);
  renderPreview();
});

function renderExperienceFormItem(item) {
  const card = document.createElement('div');
  card.className = 'card-item';
  card.id = `experience-card-${item.id}`;
  
  card.innerHTML = `
    <div class="card-item-header">
      <span class="card-item-title">Experience Detail</span>
      <button class="btn-delete-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Company</label>
        <input type="text" class="field-company" value="${item.company}" placeholder="ACME Corp">
      </div>
      <div class="form-group">
        <label>Role / Position</label>
        <input type="text" class="field-role" value="${item.role}" placeholder="Lead Designer">
      </div>
      <div class="form-group">
        <label>Start Date</label>
        <input type="text" class="field-startdate" value="${item.startDate}" placeholder="Jan 2022">
      </div>
      <div class="form-group">
        <label>End Date</label>
        <input type="text" class="field-enddate" value="${item.endDate}" placeholder="Present" ${item.current ? 'disabled' : ''}>
        <label style="flex-direction:row; gap:0.25rem; align-items:center; margin-top:0.25rem; font-size: 0.7rem; text-transform:none;">
          <input type="checkbox" class="field-current" ${item.current ? 'checked' : ''} style="width:auto; margin:0;"> Currently Work Here
        </label>
      </div>
      <div class="form-group col-span-2">
        <label>Description</label>
        <textarea class="field-description" rows="3" placeholder="Duties, technologies used, and accomplishments...">${item.description}</textarea>
      </div>
    </div>
  `;

  // Attach event listeners
  const deleteBtn = card.querySelector('.btn-delete-item');
  deleteBtn.addEventListener('click', () => {
    resumeData.experience = resumeData.experience.filter(i => i.id !== item.id);
    card.remove();
    renderPreview();
  });

  const companyInput = card.querySelector('.field-company');
  companyInput.addEventListener('input', (e) => {
    item.company = e.target.value;
    renderPreview();
  });

  const roleInput = card.querySelector('.field-role');
  roleInput.addEventListener('input', (e) => {
    item.role = e.target.value;
    renderPreview();
  });

  const startInput = card.querySelector('.field-startdate');
  startInput.addEventListener('input', (e) => {
    item.startDate = e.target.value;
    renderPreview();
  });

  const endInput = card.querySelector('.field-enddate');
  endInput.addEventListener('input', (e) => {
    item.endDate = e.target.value;
    renderPreview();
  });

  const currentCheckbox = card.querySelector('.field-current');
  currentCheckbox.addEventListener('change', (e) => {
    item.current = e.target.checked;
    endInput.disabled = item.current;
    if (item.current) {
      item.endDate = 'Present';
      endInput.value = 'Present';
    } else {
      item.endDate = '';
      endInput.value = '';
    }
    renderPreview();
  });

  const descInput = card.querySelector('.field-description');
  descInput.addEventListener('input', (e) => {
    item.description = e.target.value;
    renderPreview();
  });

  elements.experienceList.appendChild(card);
}

// ==========================================================================
// 7. Dynamic List Section - Education
// ==========================================================================
elements.btnAddEducation.addEventListener('click', () => {
  const item = {
    id: generateId(),
    school: '',
    degree: '',
    fieldOfStudy: '',
    gradDate: '',
    description: ''
  };
  resumeData.education.push(item);
  renderEducationFormItem(item);
  renderPreview();
});

function renderEducationFormItem(item) {
  const card = document.createElement('div');
  card.className = 'card-item';
  card.id = `education-card-${item.id}`;
  
  card.innerHTML = `
    <div class="card-item-header">
      <span class="card-item-title">Education Detail</span>
      <button class="btn-delete-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="form-grid">
      <div class="form-group col-span-2">
        <label>School / University</label>
        <input type="text" class="field-school" value="${item.school}" placeholder="Stanford University">
      </div>
      <div class="form-group">
        <label>Degree</label>
        <input type="text" class="field-degree" value="${item.degree}" placeholder="Bachelor of Science">
      </div>
      <div class="form-group">
        <label>Graduation Date</label>
        <input type="text" class="field-graddate" value="${item.gradDate}" placeholder="May 2021">
      </div>
      <div class="form-group col-span-2">
        <label>Description / GPA</label>
        <input type="text" class="field-description" value="${item.description}" placeholder="GPA 3.8/4.0, Honor Roll, relevant coursework...">
      </div>
    </div>
  `;

  // Attach event listeners
  const deleteBtn = card.querySelector('.btn-delete-item');
  deleteBtn.addEventListener('click', () => {
    resumeData.education = resumeData.education.filter(i => i.id !== item.id);
    card.remove();
    renderPreview();
  });

  card.querySelector('.field-school').addEventListener('input', (e) => {
    item.school = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-degree').addEventListener('input', (e) => {
    item.degree = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-graddate').addEventListener('input', (e) => {
    item.gradDate = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-description').addEventListener('input', (e) => {
    item.description = e.target.value;
    renderPreview();
  });

  elements.educationList.appendChild(card);
}

// ==========================================================================
// 8. Dynamic List Section - Projects
// ==========================================================================
elements.btnAddProject.addEventListener('click', () => {
  const item = {
    id: generateId(),
    title: '',
    tech: '',
    link: '',
    description: ''
  };
  resumeData.projects.push(item);
  renderProjectFormItem(item);
  renderPreview();
});

function renderProjectFormItem(item) {
  const card = document.createElement('div');
  card.className = 'card-item';
  card.id = `project-card-${item.id}`;
  
  card.innerHTML = `
    <div class="card-item-header">
      <span class="card-item-title">Project Detail</span>
      <button class="btn-delete-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Project Title</label>
        <input type="text" class="field-title" value="${item.title}" placeholder="E-commerce Web App">
      </div>
      <div class="form-group">
        <label>Technologies / Role</label>
        <input type="text" class="field-tech" value="${item.tech}" placeholder="React, Node.js, MongoDB">
      </div>
      <div class="form-group col-span-2">
        <label>Project URL</label>
        <input type="url" class="field-link" value="${item.link}" placeholder="github.com/username/project">
      </div>
      <div class="form-group col-span-2">
        <label>Description</label>
        <textarea class="field-description" rows="3" placeholder="Key functionalities, achievements, and layout metrics...">${item.description}</textarea>
      </div>
    </div>
  `;

  // Attach event listeners
  const deleteBtn = card.querySelector('.btn-delete-item');
  deleteBtn.addEventListener('click', () => {
    resumeData.projects = resumeData.projects.filter(i => i.id !== item.id);
    card.remove();
    renderPreview();
  });

  card.querySelector('.field-title').addEventListener('input', (e) => {
    item.title = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-tech').addEventListener('input', (e) => {
    item.tech = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-link').addEventListener('input', (e) => {
    item.link = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-description').addEventListener('input', (e) => {
    item.description = e.target.value;
    renderPreview();
  });

  elements.projectsList.appendChild(card);
}

// ==========================================================================
// 9. Skills Tag Inputs Management
// ==========================================================================
elements.btnAddSkill.addEventListener('click', () => {
  const name = elements.inputSkillName.value.trim();
  const level = elements.inputSkillLevel.value;
  if (!name) return;

  const skill = { name, level };
  resumeData.skills.push(skill);
  
  renderSkillTag(skill);
  elements.inputSkillName.value = '';
  elements.inputSkillName.focus();
  renderPreview();
});

elements.inputSkillName.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    elements.btnAddSkill.click();
  }
});

function renderSkillTag(skill) {
  const tag = document.createElement('div');
  tag.className = 'skill-tag';
  tag.innerHTML = `
    <span>${skill.name}</span>
    <span class="skill-level">${skill.level}</span>
    <button class="skill-tag-remove" type="button"><i class="fa-solid fa-xmark"></i></button>
  `;

  tag.querySelector('.skill-tag-remove').addEventListener('click', () => {
    resumeData.skills = resumeData.skills.filter(s => s !== skill);
    tag.remove();
    renderPreview();
  });

  elements.skillsList.appendChild(tag);
}

// ==========================================================================
// 10. Dynamic List Section - Languages
// ==========================================================================
elements.btnAddLanguage.addEventListener('click', () => {
  const item = {
    id: generateId(),
    name: '',
    proficiency: 'Native'
  };
  resumeData.languages.push(item);
  renderLanguageFormItem(item);
  renderPreview();
});

function renderLanguageFormItem(item) {
  const card = document.createElement('div');
  card.className = 'card-item';
  card.id = `language-card-${item.id}`;
  
  card.innerHTML = `
    <div class="card-item-header">
      <span class="card-item-title">Language Detail</span>
      <button class="btn-delete-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Language</label>
        <input type="text" class="field-name" value="${item.name}" placeholder="English">
      </div>
      <div class="form-group">
        <label>Proficiency</label>
        <select class="field-proficiency">
          <option value="Native" ${item.proficiency === 'Native' ? 'selected' : ''}>Native / Bilingual</option>
          <option value="Fluent" ${item.proficiency === 'Fluent' ? 'selected' : ''}>Fluent</option>
          <option value="Professional" ${item.proficiency === 'Professional' ? 'selected' : ''}>Professional Working</option>
          <option value="Intermediate" ${item.proficiency === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
          <option value="Beginner" ${item.proficiency === 'Beginner' ? 'selected' : ''}>Beginner</option>
        </select>
      </div>
    </div>
  `;

  // Attach event listeners
  const deleteBtn = card.querySelector('.btn-delete-item');
  deleteBtn.addEventListener('click', () => {
    resumeData.languages = resumeData.languages.filter(i => i.id !== item.id);
    card.remove();
    renderPreview();
  });

  card.querySelector('.field-name').addEventListener('input', (e) => {
    item.name = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-proficiency').addEventListener('change', (e) => {
    item.proficiency = e.target.value;
    renderPreview();
  });

  elements.languagesList.appendChild(card);
}

// ==========================================================================
// 11. Dynamic List Section - Certifications
// ==========================================================================
elements.btnAddCertification.addEventListener('click', () => {
  const item = {
    id: generateId(),
    title: '',
    issuer: '',
    date: ''
  };
  resumeData.certifications.push(item);
  renderCertificationFormItem(item);
  renderPreview();
});

function renderCertificationFormItem(item) {
  const card = document.createElement('div');
  card.className = 'card-item';
  card.id = `certification-card-${item.id}`;
  
  card.innerHTML = `
    <div class="card-item-header">
      <span class="card-item-title">Certification Detail</span>
      <button class="btn-delete-item" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
    </div>
    <div class="form-grid">
      <div class="form-group col-span-2">
        <label>Certification Name</label>
        <input type="text" class="field-title" value="${item.title}" placeholder="AWS Certified Solutions Architect">
      </div>
      <div class="form-group">
        <label>Issuing Organization</label>
        <input type="text" class="field-issuer" value="${item.issuer}" placeholder="Amazon Web Services">
      </div>
      <div class="form-group">
        <label>Date Issued</label>
        <input type="text" class="field-date" value="${item.date}" placeholder="Dec 2022">
      </div>
    </div>
  `;

  // Attach event listeners
  const deleteBtn = card.querySelector('.btn-delete-item');
  deleteBtn.addEventListener('click', () => {
    resumeData.certifications = resumeData.certifications.filter(i => i.id !== item.id);
    card.remove();
    renderPreview();
  });

  card.querySelector('.field-title').addEventListener('input', (e) => {
    item.title = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-issuer').addEventListener('input', (e) => {
    item.issuer = e.target.value;
    renderPreview();
  });

  card.querySelector('.field-date').addEventListener('input', (e) => {
    item.date = e.target.value;
    renderPreview();
  });

  elements.certificationsList.appendChild(card);
}

// ==========================================================================
// 12. Preview Sync & Rendering Templates
// ==========================================================================
function renderPreview() {
  const canvas = elements.previewCanvas;
  
  // Wipe canvas classes
  canvas.className = 'a4-page';
  canvas.style.cssText = '';

  if (appConfig.currentTemplate === 'plain') {
    canvas.classList.add('template-plain');
    renderPlainTemplate(canvas);
  } else {
    canvas.classList.add('template-modern');
    // Set modern accent theme color variables
    canvas.style.setProperty('--resume-accent', appConfig.themeColor);
    // Dynamic soft background calculations
    const hex = appConfig.themeColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    canvas.style.setProperty('--resume-accent-light', `rgba(${r}, ${g}, ${b}, 0.08)`);
    renderModernTemplate(canvas);
  }
}

// Helper: check if a section is empty to hide it on final render
function isSectionEmpty(arr) {
  return !arr || arr.length === 0;
}

// A. CLASSIC PLAIN RESUME RENDERER
function renderPlainTemplate(canvas) {
  const p = resumeData.personal;
  
  // Format Social Block
  let contactDetails = [];
  if (p.email) contactDetails.push(`<span><i class="fa-regular fa-envelope"></i> ${p.email}</span>`);
  if (p.phone) contactDetails.push(`<span><i class="fa-solid fa-phone"></i> ${p.phone}</span>`);
  if (p.location) contactDetails.push(`<span><i class="fa-solid fa-location-dot"></i> ${p.location}</span>`);
  if (p.website) contactDetails.push(`<span><i class="fa-solid fa-globe"></i> ${p.website}</span>`);
  if (p.linkedin) contactDetails.push(`<span><i class="fa-brands fa-linkedin"></i> ${p.linkedin}</span>`);

  const contactHtml = contactDetails.length > 0 
    ? `<div class="plain-contact">${contactDetails.join(' | ')}</div>` 
    : '';

  // Header Section
  let html = `
    <div class="plain-header">
      <h1 class="plain-name">${p.fullname || 'Your Name'}</h1>
      <div class="plain-title">${p.jobtitle || 'Professional Title'}</div>
      ${contactHtml}
    </div>
  `;

  // Summary
  if (p.summary) {
    html += `
      <div class="plain-section">
        <h2 class="plain-section-title">Professional Summary</h2>
        <p class="plain-summary">${p.summary}</p>
      </div>
    `;
  }

  // Work Experience
  if (!isSectionEmpty(resumeData.experience)) {
    let expItems = '';
    resumeData.experience.forEach(exp => {
      if (!exp.company && !exp.role) return;
      const dateText = exp.current ? `${exp.startDate} – Present` : `${exp.startDate} – ${exp.endDate}`;
      expItems += `
        <div class="plain-item">
          <div class="plain-item-header">
            <span>${exp.company || 'Company Name'}</span>
            <span>${dateText}</span>
          </div>
          <div class="plain-item-subheader">
            <span>${exp.role || 'Job Title'}</span>
          </div>
          ${exp.description ? `<p class="plain-item-desc">${exp.description.replace(/\n/g, '<br>')}</p>` : ''}
        </div>
      `;
    });
    if (expItems) {
      html += `
        <div class="plain-section">
          <h2 class="plain-section-title">Work Experience</h2>
          ${expItems}
        </div>
      `;
    }
  }

  // Education
  if (!isSectionEmpty(resumeData.education)) {
    let eduItems = '';
    resumeData.education.forEach(edu => {
      if (!edu.school && !edu.degree) return;
      eduItems += `
        <div class="plain-item">
          <div class="plain-item-header">
            <span>${edu.school || 'Institution'}</span>
            <span>${edu.gradDate}</span>
          </div>
          <div class="plain-item-subheader">
            <span>${edu.degree || 'Degree'}${edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}</span>
          </div>
          ${edu.description ? `<p class="plain-item-desc">${edu.description}</p>` : ''}
        </div>
      `;
    });
    if (eduItems) {
      html += `
        <div class="plain-section">
          <h2 class="plain-section-title">Education</h2>
          ${eduItems}
        </div>
      `;
    }
  }

  // Projects
  if (!isSectionEmpty(resumeData.projects)) {
    let projItems = '';
    resumeData.projects.forEach(proj => {
      if (!proj.title) return;
      const meta = proj.tech ? ` - Tech: ${proj.tech}` : '';
      const link = proj.link ? ` | Link: <a href="${proj.link}" target="_blank" style="text-decoration: underline;">${proj.link}</a>` : '';
      projItems += `
        <div class="plain-item">
          <div class="plain-item-header">
            <span>${proj.title} ${meta}</span>
          </div>
          <div class="plain-item-subheader">
            <span style="font-size:0.8rem;">${link}</span>
          </div>
          ${proj.description ? `<p class="plain-item-desc">${proj.description.replace(/\n/g, '<br>')}</p>` : ''}
        </div>
      `;
    });
    if (projItems) {
      html += `
        <div class="plain-section">
          <h2 class="plain-section-title">Projects</h2>
          ${projItems}
        </div>
      `;
    }
  }

  // Skills
  if (!isSectionEmpty(resumeData.skills)) {
    const skillsHtml = resumeData.skills.map(s => {
      return `<div class="plain-skill-item"><strong>${s.name}</strong> (${s.level})</div>`;
    }).join('');
    
    html += `
      <div class="plain-section">
        <h2 class="plain-section-title">Skills</h2>
        <div class="plain-skills-list">
          ${skillsHtml}
        </div>
      </div>
    `;
  }

  // Languages & Certifications Side-by-Side or Stacked
  let extraHtml = '';
  if (!isSectionEmpty(resumeData.languages)) {
    const langItems = resumeData.languages.map(l => {
      if (!l.name) return '';
      return `<li><strong>${l.name}</strong>: ${l.proficiency}</li>`;
    }).join('');
    
    if (langItems) {
      extraHtml += `
        <div class="plain-section" style="flex: 1;">
          <h2 class="plain-section-title">Languages</h2>
          <ul>${langItems}</ul>
        </div>
      `;
    }
  }

  if (!isSectionEmpty(resumeData.certifications)) {
    const certItems = resumeData.certifications.map(c => {
      if (!c.title) return '';
      return `<li><strong>${c.title}</strong> - ${c.issuer} (${c.date})</li>`;
    }).join('');

    if (certItems) {
      extraHtml += `
        <div class="plain-section" style="flex: 1;">
          <h2 class="plain-section-title">Certifications</h2>
          <ul>${certItems}</ul>
        </div>
      `;
    }
  }

  if (extraHtml) {
    html += `
      <div style="display: flex; gap: 2rem;">
        ${extraHtml}
      </div>
    `;
  }

  canvas.innerHTML = html;
}

// B. MODERN ATTRACTIVE RESUME RENDERER
function renderModernTemplate(canvas) {
  const p = resumeData.personal;

  // Sidebar Layout
  let sidebarHtml = '';

  // Profile Photo in Sidebar
  if (p.photo) {
    sidebarHtml += `
      <div class="modern-avatar-container">
        <img class="resume-avatar" src="${p.photo}" alt="Profile Avatar">
      </div>
    `;
  }

  // Contact Info
  let contactHtml = '';
  if (p.email) contactHtml += `<div class="modern-contact-item"><i class="fa-regular fa-envelope"></i> <span>${p.email}</span></div>`;
  if (p.phone) contactHtml += `<div class="modern-contact-item"><i class="fa-solid fa-phone"></i> <span>${p.phone}</span></div>`;
  if (p.location) contactHtml += `<div class="modern-contact-item"><i class="fa-solid fa-location-dot"></i> <span>${p.location}</span></div>`;
  if (p.website) contactHtml += `<div class="modern-contact-item"><i class="fa-solid fa-globe"></i> <span><a href="${p.website}" target="_blank" style="color:white;">${p.website}</a></span></div>`;
  if (p.linkedin) contactHtml += `<div class="modern-contact-item"><i class="fa-brands fa-linkedin"></i> <span><a href="${p.linkedin}" target="_blank" style="color:white;">${p.linkedin}</a></span></div>`;

  if (contactHtml) {
    sidebarHtml += `
      <div class="modern-sidebar-section">
        <h3 class="modern-sidebar-title">Contact</h3>
        <div class="modern-contact-list">${contactHtml}</div>
      </div>
    `;
  }

  // Skills with custom progress-bar
  if (!isSectionEmpty(resumeData.skills)) {
    let skillsHtml = '';
    resumeData.skills.forEach(s => {
      let percent = 50;
      if (s.level === 'Advanced') percent = 90;
      if (s.level === 'Intermediate') percent = 70;
      if (s.level === 'Beginner') percent = 45;

      skillsHtml += `
        <div class="modern-tag-item">
          <div class="modern-tag-meta">
            <span>${s.name}</span>
            <span>${s.level}</span>
          </div>
          <div class="modern-progress-bar">
            <div class="modern-progress-fill" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
    });
    sidebarHtml += `
      <div class="modern-sidebar-section">
        <h3 class="modern-sidebar-title">Skills</h3>
        <div class="modern-sidebar-tags">${skillsHtml}</div>
      </div>
    `;
  }

  // Languages in Sidebar
  if (!isSectionEmpty(resumeData.languages)) {
    let langHtml = '';
    resumeData.languages.forEach(l => {
      if (!l.name) return;
      langHtml += `
        <li>
          <strong>${l.name}</strong>
          <span>${l.proficiency}</span>
        </li>
      `;
    });
    if (langHtml) {
      sidebarHtml += `
        <div class="modern-sidebar-section">
          <h3 class="modern-sidebar-title">Languages</h3>
          <ul class="modern-sidebar-list">${langHtml}</ul>
        </div>
      `;
    }
  }

  // Certifications in Sidebar
  if (!isSectionEmpty(resumeData.certifications)) {
    let certHtml = '';
    resumeData.certifications.forEach(c => {
      if (!c.title) return;
      certHtml += `
        <li>
          <strong>${c.title}</strong>
          <span style="opacity: 0.85; font-size: 0.75rem;">${c.issuer} (${c.date})</span>
        </li>
      `;
    });
    if (certHtml) {
      sidebarHtml += `
        <div class="modern-sidebar-section">
          <h3 class="modern-sidebar-title">Certifications</h3>
          <ul class="modern-sidebar-list">${certHtml}</ul>
        </div>
      `;
    }
  }

  // Right Side Column Layout (Main content)
  let mainHtml = `
    <div class="modern-hero">
      <h1 class="modern-name">${p.fullname || 'Your Name'}</h1>
      <div class="modern-title">${p.jobtitle || 'Professional Title'}</div>
    </div>
  `;

  // Summary
  if (p.summary) {
    mainHtml += `
      <div class="modern-section">
        <h2 class="modern-section-title"><i class="fa-solid fa-user-tie"></i> Summary</h2>
        <p class="modern-summary">${p.summary}</p>
      </div>
    `;
  }

  // Experience
  if (!isSectionEmpty(resumeData.experience)) {
    let expTimeline = '';
    resumeData.experience.forEach(exp => {
      if (!exp.company && !exp.role) return;
      const dateText = exp.current ? `${exp.startDate} – Present` : `${exp.startDate} – ${exp.endDate}`;
      expTimeline += `
        <div class="modern-item">
          <div class="modern-item-meta">
            <div>${exp.company || 'Company Name'}</div>
            <div class="duration">${dateText}</div>
          </div>
          <div class="modern-item-content">
            <h3 class="modern-item-title">${exp.role || 'Job Title'}</h3>
            ${exp.description ? `<p class="modern-item-desc">${exp.description.replace(/\n/g, '<br>')}</p>` : ''}
          </div>
        </div>
      `;
    });
    if (expTimeline) {
      mainHtml += `
        <div class="modern-section">
          <h2 class="modern-section-title"><i class="fa-solid fa-briefcase"></i> Experience</h2>
          <div class="modern-timeline">${expTimeline}</div>
        </div>
      `;
    }
  }

  // Education
  if (!isSectionEmpty(resumeData.education)) {
    let eduTimeline = '';
    resumeData.education.forEach(edu => {
      if (!edu.school && !edu.degree) return;
      eduTimeline += `
        <div class="modern-item">
          <div class="modern-item-meta">
            <div>${edu.school || 'School Name'}</div>
            <div class="duration">${edu.gradDate}</div>
          </div>
          <div class="modern-item-content">
            <h3 class="modern-item-title">${edu.degree || 'Degree'}${edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}</h3>
            ${edu.description ? `<p class="modern-item-desc">${edu.description}</p>` : ''}
          </div>
        </div>
      `;
    });
    if (eduTimeline) {
      mainHtml += `
        <div class="modern-section">
          <h2 class="modern-section-title"><i class="fa-solid fa-graduation-cap"></i> Education</h2>
          <div class="modern-timeline">${eduTimeline}</div>
        </div>
      `;
    }
  }

  // Projects
  if (!isSectionEmpty(resumeData.projects)) {
    let projTimeline = '';
    resumeData.projects.forEach(proj => {
      if (!proj.title) return;
      const techText = proj.tech ? `<div class="modern-item-subtitle">${proj.tech}</div>` : '';
      const linkText = proj.link ? `<div class="duration"><a href="${proj.link}" target="_blank" style="text-decoration:underline; color:var(--resume-accent);"><i class="fa-solid fa-link"></i> Portfolio Link</a></div>` : '';
      
      projTimeline += `
        <div class="modern-item">
          <div class="modern-item-meta">
            <div>${proj.title}</div>
            ${linkText}
          </div>
          <div class="modern-item-content">
            ${techText}
            ${proj.description ? `<p class="modern-item-desc">${proj.description.replace(/\n/g, '<br>')}</p>` : ''}
          </div>
        </div>
      `;
    });
    if (projTimeline) {
      mainHtml += `
        <div class="modern-section">
          <h2 class="modern-section-title"><i class="fa-solid fa-code"></i> Projects</h2>
          <div class="modern-timeline">${projTimeline}</div>
        </div>
      `;
    }
  }

  canvas.innerHTML = `
    <aside class="modern-sidebar">${sidebarHtml}</aside>
    <main class="modern-main">${mainHtml}</main>
  `;
}

// ==========================================================================
// 13. Template Config controls & Theme Color pickers
// ==========================================================================
elements.btnTmplPlain.addEventListener('click', () => {
  appConfig.currentTemplate = 'plain';
  elements.btnTmplPlain.classList.add('active');
  elements.btnTmplModern.classList.remove('active');
  elements.colorPickerContainer.style.display = 'none';
  renderPreview();
});

elements.btnTmplModern.addEventListener('click', () => {
  appConfig.currentTemplate = 'modern';
  elements.btnTmplModern.classList.add('active');
  elements.btnTmplPlain.classList.remove('active');
  elements.colorPickerContainer.style.display = 'flex';
  renderPreview();
});

elements.colorCircles.forEach(circle => {
  circle.addEventListener('click', () => {
    elements.colorCircles.forEach(c => c.classList.remove('active'));
    circle.classList.add('active');
    appConfig.themeColor = circle.dataset.color;
    renderPreview();
  });
});

// ==========================================================================
// 14. Clear All / Dynamic List Cleaners
// ==========================================================================
elements.btnClear.addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all resume details? This action cannot be undone.')) {
    clearFormDetails();
  }
});

function clearFormDetails() {
  // Wipe state
  resumeData = {
    personal: { fullname: '', jobtitle: '', email: '', phone: '', location: '', website: '', linkedin: '', photo: '', summary: '' },
    experience: [],
    education: [],
    projects: [],
    skills: [],
    languages: [],
    certifications: []
  };

  // Wipe Form inputs
  elements.inputFullname.value = '';
  elements.inputJobTitle.value = '';
  elements.inputEmail.value = '';
  elements.inputPhone.value = '';
  elements.inputLocation.value = '';
  elements.inputWebsite.value = '';
  elements.inputLinkedin.value = '';
  elements.inputPhoto.value = '';
  elements.inputSummary.value = '';
  updatePhotoPreview();

  // Wipe dynamic DOM nodes
  elements.experienceList.innerHTML = '';
  elements.educationList.innerHTML = '';
  elements.projectsList.innerHTML = '';
  elements.skillsList.innerHTML = '';
  elements.languagesList.innerHTML = '';
  elements.certificationsList.innerHTML = '';

  renderPreview();
}

// ==========================================================================
// 15. Load Sample Data System
// ==========================================================================
elements.btnLoadSample.addEventListener('click', () => {
  clearFormDetails();

  // Populated state data
  resumeData.personal = {
    fullname: 'Alexander Mercer',
    jobtitle: 'Senior Solutions Architect',
    email: 'alex.mercer@gmail.com',
    phone: '+1 (555) 728-1092',
    location: 'Seattle, WA',
    website: 'alexmercer.dev',
    linkedin: 'linkedin.com/in/alexmercer',
    photo: '', // default empty, fallback to clean layouts
    summary: 'Highly analytical and detail-oriented Solutions Architect with 8+ years of experience designing and executing enterprise AWS cloud migrations, web infrastructures, and microservice topologies. Passionate about optimization, developer experience, and scalability.'
  };

  resumeData.experience = [
    {
      id: generateId(),
      company: 'Amazon Web Services (AWS)',
      role: 'Senior Cloud Consultant',
      startDate: 'Mar 2022',
      endDate: 'Present',
      current: true,
      description: '• Orchestrated hybrid-cloud migration roadmaps for Fortune 500 tech companies, reducing database operations expenses by 32%.\n• Designed and automated IaC deployments using Terraform and CloudFormation for multi-region container clusters (ECS/EKS).\n• Collaborated with core security squads to establish unified IAM guardrails across 400+ AWS member accounts.'
    },
    {
      id: generateId(),
      company: 'Nordstrom Digital',
      role: 'Cloud Infrastructure Engineer',
      startDate: 'Jun 2019',
      endDate: 'Feb 2022',
      current: false,
      description: '• Architected a high-throughput event-driven inventory ingestion system handling over 250M events per day using Node.js and AWS Kinesis.\n• Maintained 99.99% system availability during major retail events (Anniversary Sale) via load testing and auto-scaling rules.\n• Mentored 6 junior devs on Serverless framework and GraphQL designs.'
    }
  ];

  resumeData.education = [
    {
      id: generateId(),
      school: 'University of Washington',
      degree: 'Master of Science',
      fieldOfStudy: 'Computer Science & Engineering',
      gradDate: 'June 2019',
      description: 'Specialization in Distributed Systems. Graduate Teaching Assistant for Cloud Computing Systems.'
    },
    {
      id: generateId(),
      school: 'Washington State University',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Software Engineering',
      gradDate: 'May 2017',
      description: 'GPA: 3.92/4.0. Magna Cum Laude. President of the Association for Computing Machinery (ACM) Chapter.'
    }
  ];

  resumeData.projects = [
    {
      id: generateId(),
      title: 'KubeForge CLI',
      tech: 'Go, Kubernetes, Cobra',
      link: 'github.com/alexmercer/kubeforge',
      description: 'Open-source command-line tool that scaffolding local multi-node Kubernetes clusters with preset monitoring layers. Received over 1,500 GitHub Stars.'
    },
    {
      id: generateId(),
      title: 'Serverless Event Engine',
      tech: 'TypeScript, DynamoDB, AWS Lambda',
      link: 'github.com/alexmercer/event-engine',
      description: 'A reference architecture blueprint showcasing zero-cold-start REST APIs leveraging serverless database pools and edge caching.'
    }
  ];

  resumeData.skills = [
    { name: 'AWS Cloud Services', level: 'Advanced' },
    { name: 'Kubernetes & Docker', level: 'Advanced' },
    { name: 'Terraform & IaC', level: 'Advanced' },
    { name: 'JavaScript & Node.js', level: 'Advanced' },
    { name: 'Go / Golang', level: 'Intermediate' },
    { name: 'CI/CD Pipelines', level: 'Advanced' },
    { name: 'System Design', level: 'Advanced' }
  ];

  resumeData.languages = [
    { id: generateId(), name: 'English', proficiency: 'Native' },
    { id: generateId(), name: 'German', proficiency: 'Intermediate' }
  ];

  resumeData.certifications = [
    { id: generateId(), title: 'AWS Solutions Architect Professional', issuer: 'Amazon Web Services', date: 'Jan 2024' },
    { id: generateId(), title: 'Certified Kubernetes Administrator (CKA)', issuer: 'The Linux Foundation', date: 'Nov 2023' }
  ];

  // Sync state back to DOM Forms
  elements.inputFullname.value = resumeData.personal.fullname;
  elements.inputJobTitle.value = resumeData.personal.jobtitle;
  elements.inputEmail.value = resumeData.personal.email;
  elements.inputPhone.value = resumeData.personal.phone;
  elements.inputLocation.value = resumeData.personal.location;
  elements.inputWebsite.value = resumeData.personal.website;
  elements.inputLinkedin.value = resumeData.personal.linkedin;
  elements.inputSummary.value = resumeData.personal.summary;
  updatePhotoPreview();

  // Populate dynamic list DOMs
  resumeData.experience.forEach(item => renderExperienceFormItem(item));
  resumeData.education.forEach(item => renderEducationFormItem(item));
  resumeData.projects.forEach(item => renderProjectFormItem(item));
  resumeData.skills.forEach(item => renderSkillTag(item));
  resumeData.languages.forEach(item => renderLanguageFormItem(item));
  resumeData.certifications.forEach(item => renderCertificationFormItem(item));

  // Switch template to modern to display colors on load
  appConfig.currentTemplate = 'modern';
  elements.btnTmplModern.classList.add('active');
  elements.btnTmplPlain.classList.remove('active');
  elements.colorPickerContainer.style.display = 'flex';

  renderPreview();
});

// ==========================================================================
// 16. JSON Save (Backup) / Restore (Import) System
// ==========================================================================
elements.btnExport.addEventListener('click', () => {
  if (!resumeData.personal.fullname && isSectionEmpty(resumeData.experience)) {
    alert('Nothing to backup! Enter some details first.');
    return;
  }
  const jsonString = JSON.stringify(resumeData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  const name = resumeData.personal.fullname 
    ? resumeData.personal.fullname.toLowerCase().replace(/\s+/g, '-') 
    : 'resume';
  link.download = `${name}-forge-backup.json`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

elements.btnImportFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsedData = JSON.parse(event.target.result);
      
      // Basic validating check
      if (!parsedData.personal || !parsedData.experience || !parsedData.education) {
        alert('Invalid backup file. Make sure you select a valid ResumeForge JSON backup.');
        return;
      }

      // Safe clean load
      clearFormDetails();
      resumeData = parsedData;

      // Populate Inputs
      elements.inputFullname.value = resumeData.personal.fullname || '';
      elements.inputJobTitle.value = resumeData.personal.jobtitle || '';
      elements.inputEmail.value = resumeData.personal.email || '';
      elements.inputPhone.value = resumeData.personal.phone || '';
      elements.inputLocation.value = resumeData.personal.location || '';
      elements.inputWebsite.value = resumeData.personal.website || '';
      elements.inputLinkedin.value = resumeData.personal.linkedin || '';
      elements.inputSummary.value = resumeData.personal.summary || '';
      updatePhotoPreview();

      // Populate Dynamic Lists DOMs
      if (resumeData.experience) resumeData.experience.forEach(item => renderExperienceFormItem(item));
      if (resumeData.education) resumeData.education.forEach(item => renderEducationFormItem(item));
      if (resumeData.projects) resumeData.projects.forEach(item => renderProjectFormItem(item));
      if (resumeData.skills) resumeData.skills.forEach(item => renderSkillTag(item));
      if (resumeData.languages) resumeData.languages.forEach(item => renderLanguageFormItem(item));
      if (resumeData.certifications) resumeData.certifications.forEach(item => renderCertificationFormItem(item));

      renderPreview();
      alert('Resume data successfully restored!');
    } catch (err) {
      alert('Error parsing JSON backup file. Please try again.');
    }
  };
  reader.readAsText(file);
  elements.btnImportFile.value = ''; // Reset input element
});

// ==========================================================================
// 17. PDF Download Execution using html2pdf.js
// ==========================================================================
function executePdfDownload() {
  const canvas = elements.previewCanvas;
  const originalText = elements.btnDownloadPdf.innerHTML;

  // Add micro-animation loader state
  elements.btnDownloadPdf.disabled = true;
  elements.btnDownloadPdf.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Generating PDF...`;

  // Filename formatting
  const name = resumeData.personal.fullname 
    ? resumeData.personal.fullname.replace(/\s+/g, '_') 
    : 'Resume';
  
  // PDF Configuration
  const options = {
    margin: 0,
    filename: `${name}_Resume.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true, 
      letterRendering: true,
      scrollX: 0,
      scrollY: 0
    },
    jsPDF: { 
      unit: 'mm', 
      format: 'a4', 
      orientation: 'portrait' 
    }
  };

  // Run PDF conversion
  html2pdf().from(canvas).set(options).save().then(() => {
    // Restore button state
    elements.btnDownloadPdf.disabled = false;
    elements.btnDownloadPdf.innerHTML = originalText;
  }).catch(err => {
    console.error('PDF generation error:', err);
    elements.btnDownloadPdf.disabled = false;
    elements.btnDownloadPdf.innerHTML = originalText;
    alert('An error occurred during PDF generation. Please try again.');
  });
}

elements.btnDownloadPdf.addEventListener('click', () => {
  if (authState.user) {
    executePdfDownload();
  } else {
    // If not authenticated, open the login/signup modal and flag to download after
    authState.downloadAfterAuth = true;
    openAuthModal();
  }
});

// ==========================================================================
// 18. Supabase Authentication UI Controllers & Logic
// ==========================================================================

function openAuthModal() {
  elements.authModalOverlay.classList.add('active');
  resetAuthForms();
}

function closeAuthModal() {
  elements.authModalOverlay.classList.remove('active');
  authState.downloadAfterAuth = false;
  resetAuthForms();
}

function resetAuthForms() {
  elements.signinEmail.value = '';
  elements.signinPassword.value = '';
  elements.signupEmail.value = '';
  elements.signupPassword.value = '';
  
  elements.signinError.style.display = 'none';
  elements.signinSuccess.style.display = 'none';
  elements.signupError.style.display = 'none';
  elements.signupSuccess.style.display = 'none';
  
  elements.btnSubmitSignin.disabled = false;
  elements.btnSubmitSignin.innerHTML = 'Sign In';
  elements.btnSubmitSignup.disabled = false;
  elements.btnSubmitSignup.innerHTML = 'Sign Up';
}

// Tab Switching
elements.tabSignin.addEventListener('click', () => {
  elements.tabSignin.classList.add('active');
  elements.tabSignup.classList.remove('active');
  elements.formSignin.classList.add('active');
  elements.formSignup.classList.remove('active');
  resetAuthForms();
});

elements.tabSignup.addEventListener('click', () => {
  elements.tabSignup.classList.add('active');
  elements.tabSignin.classList.remove('active');
  elements.formSignup.classList.add('active');
  elements.formSignin.classList.remove('active');
  resetAuthForms();
});

// Close controls
elements.btnCloseAuth.addEventListener('click', closeAuthModal);
elements.authModalOverlay.addEventListener('click', (e) => {
  if (e.target === elements.authModalOverlay) {
    closeAuthModal();
  }
});

// Header UI Auth State Update
function updateAuthUI(user) {
  if (!elements.authStatusContainer) return;
  
  if (user) {
    elements.authStatusContainer.innerHTML = `
      <div class="auth-user-badge">
        <i class="fa-solid fa-circle-user"></i>
        <span class="auth-user-email" title="${user.email}">${user.email}</span>
      </div>
      <button id="btn-signout" class="btn btn-secondary btn-signout">
        <i class="fa-solid fa-right-from-bracket"></i> Sign Out
      </button>
    `;
    
    // Attach signout listener dynamically
    const btnSignout = document.getElementById('btn-signout');
    if (btnSignout) {
      btnSignout.addEventListener('click', async () => {
        const { error } = await supabaseClient.auth.signOut();
        if (error) console.error('Sign out error:', error);
      });
    }
  } else {
    elements.authStatusContainer.innerHTML = `
      <button id="btn-signin-trigger" class="btn btn-secondary">
        <i class="fa-solid fa-right-to-bracket"></i> Sign In
      </button>
    `;
    
    // Attach signin trigger listener dynamically
    const btnSigninTrigger = document.getElementById('btn-signin-trigger');
    if (btnSigninTrigger) {
      btnSigninTrigger.addEventListener('click', () => {
        authState.downloadAfterAuth = false;
        openAuthModal();
      });
    }
  }
}

// Sign In Submit Handler
elements.formSignin.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = elements.signinEmail.value.trim();
  const password = elements.signinPassword.value;
  
  elements.signinError.style.display = 'none';
  elements.signinSuccess.style.display = 'none';
  
  elements.btnSubmitSignin.disabled = true;
  elements.btnSubmitSignin.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Signing In...`;
  
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      elements.signinError.innerText = error.message;
      elements.signinError.style.display = 'block';
      elements.btnSubmitSignin.disabled = false;
      elements.btnSubmitSignin.innerHTML = 'Sign In';
    } else {
      elements.signinSuccess.innerText = 'Success! Signing you in...';
      elements.signinSuccess.style.display = 'block';
      
      setTimeout(() => {
        const needsDownload = authState.downloadAfterAuth;
        closeAuthModal();
        if (needsDownload) {
          executePdfDownload();
        }
      }, 1000);
    }
  } catch (err) {
    console.error('Sign-in exception:', err);
    elements.signinError.innerText = 'An unexpected error occurred. Please try again.';
    elements.signinError.style.display = 'block';
    elements.btnSubmitSignin.disabled = false;
    elements.btnSubmitSignin.innerHTML = 'Sign In';
  }
});

// Sign Up Submit Handler
elements.formSignup.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = elements.signupEmail.value.trim();
  const password = elements.signupPassword.value;
  
  elements.signupError.style.display = 'none';
  elements.signupSuccess.style.display = 'none';
  
  if (password.length < 6) {
    elements.signupError.innerText = 'Password must be at least 6 characters.';
    elements.signupError.style.display = 'block';
    return;
  }
  
  elements.btnSubmitSignup.disabled = true;
  elements.btnSubmitSignup.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Registering...`;
  
  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password
    });
    
    if (error) {
      elements.signupError.innerText = error.message;
      elements.signupError.style.display = 'block';
      elements.btnSubmitSignup.disabled = false;
      elements.btnSubmitSignup.innerHTML = 'Sign Up';
    } else {
      // Check if session is active or email confirmation is required
      if (data?.session) {
        elements.signupSuccess.innerText = 'Registration successful!';
        elements.signupSuccess.style.display = 'block';
        
        setTimeout(() => {
          const needsDownload = authState.downloadAfterAuth;
          closeAuthModal();
          if (needsDownload) {
            executePdfDownload();
          }
        }, 1000);
      } else {
        elements.signupSuccess.innerText = 'Sign up successful! Please check your email inbox to confirm your account, then sign in here.';
        elements.signupSuccess.style.display = 'block';
        elements.btnSubmitSignup.disabled = false;
        elements.btnSubmitSignup.innerHTML = 'Sign Up';
      }
    }
  } catch (err) {
    console.error('Sign-up exception:', err);
    elements.signupError.innerText = 'An unexpected error occurred. Please try again.';
    elements.signupError.style.display = 'block';
    elements.btnSubmitSignup.disabled = false;
    elements.btnSubmitSignup.innerHTML = 'Sign Up';
  }
});

// ==========================================================================
// 19. Initial Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Setup empty initial canvas
  renderPreview();

  // Initialize Supabase Auth state listener
  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
      const user = session?.user || null;
      authState.user = user;
      updateAuthUI(user);
    });
  } else {
    console.error('Supabase SDK was not loaded correctly.');
  }
});

// Animate skills when the page opens.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.body.classList.add('skills-ready'));
});

// Switch themes and remember the choice.
const themeButton = document.querySelector('#theme-toggle');
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeButton.textContent = dark ? 'Light mode' : 'Dark mode';
  themeButton.setAttribute('aria-pressed', String(dark));
}
setTheme(localStorage.getItem('theme') === 'dark');
themeButton.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
});

// Show a toast for three seconds when a job is clicked.
const toast = document.querySelector('#toast');
let toastTimer;
document.querySelectorAll('.job').forEach(job => {
  job.addEventListener('click', () => {
    const company = job.querySelector('.job-button').dataset.company;
    toast.textContent = `Learn more about my role at ${company}`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  });
});

// Export the resume as a PDF in light mode.
const pdfButton = document.querySelector('#download-pdf');
pdfButton.addEventListener('click', async () => {
  const wasDark = document.body.classList.contains('dark');
  pdfButton.disabled = true;
  setTheme(false);
  document.body.classList.add('pdf-export');
  try {
    await document.fonts.ready;
    await html2pdf().set({
      margin: 8,
      filename: 'Prisha-Jahagirdar-Resume.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(document.body).save();
  } catch (error) {
    alert('Could not create the PDF. Please try again.');
  } finally {
    document.body.classList.remove('pdf-export');
    setTheme(wasDark);
    pdfButton.disabled = false;
  }
});

// Validate and send the contact form.
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
function showStatus(message, type) {
  status.textContent = message;
  status.className = type;
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const name = form.elements.name;
  const email = form.elements.email;
  const message = form.elements.message;
  if (!name.value.trim()) {
    showStatus('Please enter your name.', 'error');
    name.focus();
    return;
  }
  if (!email.value.trim() || !email.validity.valid) {
    showStatus('Please enter a valid email address.', 'error');
    email.focus();
    return;
  }
  if (message.value.trim().length < 10) {
    showStatus('Your message must be at least 10 characters.', 'error');
    message.focus();
    return;
  }
  // Replace YOUR_FORM_ID in HTML to enable real delivery.
  if (form.action.includes('YOUR_FORM_ID')) {
    showStatus('The form is valid, but message delivery is not configured yet.', 'error');
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  showStatus('Sending...', '');
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: new FormData(form),
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Send failed');
    showStatus('Message sent successfully!', 'success');
    form.reset();
  } catch (error) {
    showStatus('Unable to send your message. Please try again.', 'error');
  } finally {
    submit.disabled = false;
  }
});

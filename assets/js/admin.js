document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.admin-sidebar');
  document.querySelector('.admin-sidebar-toggle')?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  const modal = document.querySelector('.admin-modal');
  const toast = document.querySelector('.admin-toast');
  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2600);
  };
  const openModal = () => modal?.classList.add('open');
  const closeModal = () => modal?.classList.remove('open');
  document.querySelectorAll('[data-open-modal]').forEach(button => button.addEventListener('click', openModal));
  document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeModal));
  modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

  document.querySelectorAll('[data-admin-form]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    const title = form.elements.title?.value.trim();
    const category = form.elements.category?.value.trim() || 'عمومی';
    if (title) {
      const table = document.querySelector('.admin-table tbody');
      if (table) {
        const row = table.insertRow(0);
        const date = new Intl.DateTimeFormat('fa-IR').format(new Date());
        [title, category, date, 'پیش‌نویس', ''].forEach((value, index) => {
          const cell = row.insertCell();
          if (index === 3) {
            const badge = document.createElement('span');
            badge.className = 'status draft';
            badge.textContent = value;
            cell.appendChild(badge);
          } else if (index === 4) {
            const button = document.createElement('button');
            button.className = 'admin-btn danger small';
            button.textContent = 'حذف';
            button.type = 'button';
            button.addEventListener('click', () => removeRow(row));
            cell.appendChild(button);
          } else cell.textContent = value;
        });
        showToast('مورد جدید به جدول نمایشی اضافه شد.');
      } else showToast('درخواست شما در این نسخه نمایشی ثبت شد.');
    } else showToast('عنوان را وارد کنید.');
    form.reset();
    closeModal();
  }));

  const removeRow = row => {
    if (window.confirm('این مورد نمایشی حذف شود؟')) {
      row.remove();
      showToast('مورد نمایشی حذف شد.');
    }
  };
  document.querySelectorAll('[data-delete-row]').forEach(button => button.addEventListener('click', () => {
    const row = button.closest('tr');
    if (row) removeRow(row);
  }));
  document.querySelectorAll('[data-delete-photo]').forEach(button => button.addEventListener('click', () => {
    const photo = button.closest('.admin-photo');
    if (photo) removeRow(photo);
  }));
  document.querySelectorAll('[data-edit-photo]').forEach(button => button.addEventListener('click', () => {
    showToast('ویرایش تصویر در این نسخه‌ی نمایشی فعال نیست.');
  }));
  document.querySelector('[data-settings-form]')?.addEventListener('submit', event => {
    event.preventDefault();
    showToast('تنظیمات در این نسخه‌ی نمایشی ذخیره نمی‌شوند.');
  });

  document.querySelector('[data-login-form]')?.addEventListener('submit', event => {
    event.preventDefault();
    window.location.href = 'dashboard.html';
  });
});

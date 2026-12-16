document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.admin-sidebar');
  const sidebarToggle = document.querySelector('.admin-sidebar-toggle');
  const sidebarOverlay = document.querySelector('[data-admin-overlay]');
  const mobileAdmin = window.matchMedia('(max-width: 900px)');
  let previousBodyOverflow = '';
  const closeSidebar = () => {
    if (!sidebar || !sidebarToggle) return;
    sidebar.classList.remove('open');
    sidebar.setAttribute('aria-hidden', 'true');
    sidebarOverlay?.classList.remove('open');
    sidebarOverlay?.setAttribute('aria-hidden', 'true');
    sidebarToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('admin-drawer-open');
    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = '';
  };
  const openSidebar = () => {
    if (!sidebar || !sidebarToggle) return;
    previousBodyOverflow = document.body.style.overflow;
    sidebar.classList.add('open');
    sidebar.setAttribute('aria-hidden', 'false');
    sidebarOverlay?.classList.add('open');
    sidebarOverlay?.setAttribute('aria-hidden', 'false');
    sidebarToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('admin-drawer-open');
    document.body.style.overflow = 'hidden';
  };
  const syncSidebar = () => {
    if (mobileAdmin.matches) closeSidebar();
    else {
      sidebar?.setAttribute('aria-hidden', 'false');
      sidebarOverlay?.classList.remove('open');
      sidebarOverlay?.setAttribute('aria-hidden', 'true');
    }
  };
  syncSidebar();
  mobileAdmin.addEventListener?.('change', syncSidebar);
  sidebarToggle?.addEventListener('click', () => {
    if (sidebarToggle.getAttribute('aria-expanded') === 'true') closeSidebar();
    else openSidebar();
  });
  sidebarOverlay?.addEventListener('click', closeSidebar);
  sidebar?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (mobileAdmin.matches) closeSidebar();
  }));

  const modal = document.querySelector('.admin-modal');
  const toast = document.querySelector('.admin-toast');
  const openModalButtons = [...document.querySelectorAll('[data-open-modal]')];
  let modalOpener = null;
  const lockBody = () => {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  };
  const unlockBody = () => {
    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = '';
  };
  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2600);
  };
  const openModal = event => {
    if (!modal) return;
    modalOpener = event?.currentTarget || document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    lockBody();
    modal.querySelector('input:not([type="file"]),textarea,select,button')?.focus({ preventScroll: true });
  };
  const closeModal = () => {
    if (!modal?.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    unlockBody();
    modalOpener?.focus?.({ preventScroll: true });
    modalOpener = null;
  };
  openModalButtons.forEach(button => button.addEventListener('click', openModal));
  document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeModal));
  modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (modal?.classList.contains('open')) closeModal();
      else if (sidebarToggle?.getAttribute('aria-expanded') === 'true') {
        closeSidebar();
        sidebarToggle.focus();
      }
    }
  });

  document.querySelectorAll('.admin-table').forEach(table => {
    const labels = [...table.querySelectorAll('thead th')].map(cell => cell.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(row => {
      [...row.cells].forEach((cell, index) => {
        cell.dataset.label = labels[index] || 'جزئیات';
      });
    });
  });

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
          cell.dataset.label = ['عنوان', 'دسته', 'تاریخ', 'وضعیت', 'عملیات'][index];
          if (index === 3) {
            const badge = document.createElement('span');
            badge.className = 'status draft';
            badge.textContent = value;
            cell.appendChild(badge);
          } else if (index === 4) {
            const editButton = document.createElement('button');
            editButton.className = 'admin-btn secondary small';
            editButton.textContent = 'ویرایش';
            editButton.type = 'button';
            editButton.addEventListener('click', () => showToast('ویرایش در این نسخه‌ی نمایشی فعال نیست.'));
            cell.appendChild(editButton);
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
  document.querySelectorAll('[data-edit-row]').forEach(button => button.addEventListener('click', () => {
    showToast('ویرایش در این نسخه‌ی نمایشی فعال نیست.');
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

(function(){
  const STORAGE_KEY = 'contacts_v1';
  let contacts = [];

  const contactsList = document.getElementById('contactsList');
  const contactForm = document.getElementById('contactForm');
  const modalTitle = document.getElementById('modalTitle');
  const contactIndexInput = document.getElementById('contactIndex');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const contactModalEl = document.getElementById('contactModal');
  const contactModal = new bootstrap.Modal(contactModalEl);

  function loadContacts(){
    try{
      contacts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    }catch(e){ contacts = []; }
  }

  function saveContacts(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }

  function renderContacts(){
    if(!contacts.length){
      contactsList.innerHTML = '<tr><td colspan="4" class="text-muted p-3">No contacts yet. Click "Add Contact" to begin.</td></tr>';
      return;
    }
    contactsList.innerHTML = contacts.map((c, idx) => {
      return `
        <tr data-idx="${idx}">
          <td>${escapeHtml(c.name)}</td>
          <td>${escapeHtml(c.email)}</td>
          <td>${escapeHtml(c.phone||'')}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-2 btn-edit" data-idx="${idx}">Edit</button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-idx="${idx}">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/[&<>"']/g, function(s){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]);
    });
  }

  // Handle form submit for add/edit
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const idx = parseInt(contactIndexInput.value, 10);
    const contact = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim()
    };
    if(!contact.name || !contact.email){
      return; // HTML required attrs should prevent this
    }
    if(idx >= 0){
      contacts[idx] = contact;
    } else {
      contacts.push(contact);
    }
    saveContacts();
    renderContacts();
    contactModal.hide();
    resetForm();
  });

  // Reset form fields
  function resetForm(){
    contactIndexInput.value = -1;
    contactForm.reset();
    modalTitle.textContent = 'Add Contact';
  }

  // Click handlers via delegation
  contactsList.addEventListener('click', function(e){
    const editBtn = e.target.closest('.btn-edit');
    const delBtn = e.target.closest('.btn-delete');
    if(editBtn){
      const idx = parseInt(editBtn.getAttribute('data-idx'),10);
      openEdit(idx);
    } else if(delBtn){
      const idx = parseInt(delBtn.getAttribute('data-idx'),10);
      deleteContact(idx);
    }
  });

  function openEdit(idx){
    const c = contacts[idx];
    if(!c) return;
    contactIndexInput.value = idx;
    nameInput.value = c.name;
    emailInput.value = c.email;
    phoneInput.value = c.phone || '';
    modalTitle.textContent = 'Edit Contact';
    contactModal.show();
  }

  function deleteContact(idx){
    if(!Number.isInteger(idx) || idx < 0 || idx >= contacts.length) return;
    if(!confirm('Delete this contact?')) return;
    contacts.splice(idx, 1);
    saveContacts();
    renderContacts();
  }

  // Init
  loadContacts();
  renderContacts();

  // When modal opened for new contact, ensure form cleared
  document.getElementById('addContactBtn').addEventListener('click', function(){
    resetForm();
  });

})();

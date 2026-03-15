let people = [];
let items = [];
let tipPercent = 15;

const $ = id => document.getElementById(id);

// Add person
$('add-person-btn').addEventListener('click', addPerson);
$('person-name').addEventListener('keydown', e => { if (e.key === 'Enter') addPerson(); });

function addPerson() {
    const name = $('person-name').value.trim();
    if (!name || people.includes(name)) return;
    people.push(name);
    $('person-name').value = '';
    render();
}

// Add item
$('add-item-btn').addEventListener('click', addItem);
$('item-price').addEventListener('keydown', e => { if (e.key === 'Enter') addItem(); });

function addItem() {
    const name = $('item-name').value.trim();
    const price = parseFloat($('item-price').value);
    if (!name || isNaN(price) || price <= 0) return;
    items.push({ id: Date.now(), name, price, assignedTo: [] });
    $('item-name').value = '';
    $('item-price').value = '';
    render();
}

// Tip buttons
document.querySelectorAll('.tip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tipPercent = parseInt(btn.dataset.tip);
        $('custom-tip').value = '';
        render();
    });
});

$('custom-tip').addEventListener('input', () => {
    document.querySelectorAll('.tip-btn').forEach(b => b.classList.remove('active'));
    tipPercent = parseInt($('custom-tip').value) || 0;
    render();
});

function togglePersonOnItem(itemId, person) {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const idx = item.assignedTo.indexOf(person);
    if (idx === -1) item.assignedTo.push(person);
    else item.assignedTo.splice(idx, 1);
    render();
}

function removeItem(id) {
    items = items.filter(i => i.id !== id);
    render();
}

function removePerson(name) {
    people = people.filter(p => p !== name);
    items.forEach(item => {
        item.assignedTo = item.assignedTo.filter(p => p !== name);
    });
    render();
}

function render() {
    // People tags
    $('people-list').innerHTML = people.map(p =>
        `<span class="tag">${p}<button class="remove" onclick="removePerson('${p.replace(/'/g, "\\'")}')">✕</button></span>`
    ).join('');

    // Items
    $('items-list').innerHTML = items.map(item => `
        <div class="item-card">
            <div class="item-header">
                <span class="name">${item.name}</span>
                <span class="price">$${item.price.toFixed(2)}</span>
                <button class="remove" onclick="removeItem(${item.id})">✕</button>
            </div>
            <div class="item-people">
                ${people.length > 0 ? people.map(p =>
                    `<span class="person-chip ${item.assignedTo.includes(p) ? 'selected' : ''}" onclick="togglePersonOnItem(${item.id}, '${p.replace(/'/g, "\\'")}')">${p}</span>`
                ).join('') : '<span style="color:var(--muted);font-size:0.8rem">Add people first</span>'}
            </div>
        </div>
    `).join('');

    // Summary
    const subtotal = items.reduce((s, i) => s + i.price, 0);
    const tipAmt = subtotal * (tipPercent / 100);
    const total = subtotal + tipAmt;

    $('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    $('tip-pct').textContent = tipPercent;
    $('tip-amount').textContent = `$${tipAmt.toFixed(2)}`;
    $('total').textContent = `$${total.toFixed(2)}`;

    // Calculate per person
    const owes = {};
    people.forEach(p => owes[p] = 0);

    items.forEach(item => {
        if (item.assignedTo.length > 0) {
            const share = item.price / item.assignedTo.length;
            item.assignedTo.forEach(p => owes[p] += share);
        } else if (people.length > 0) {
            const share = item.price / people.length;
            people.forEach(p => owes[p] += share);
        }
    });

    // Add tip proportionally
    if (subtotal > 0 && people.length > 0) {
        people.forEach(p => {
            owes[p] += (owes[p] / subtotal) * tipAmt;
        });
    }

    $('results').innerHTML = people.length > 0 ? people.map(p =>
        `<div class="result-item"><span class="person-name">${p}</span><span class="person-amount">$${(owes[p] || 0).toFixed(2)}</span></div>`
    ).join('') : '<p style="color:var(--muted);text-align:center;padding:16px">Add people and items to see the split</p>';
}

render();

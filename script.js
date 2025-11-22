'use strict';

class Worker {
    constructor(firstName, lastName, age, hasChildren) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.age = age;
        this.hasChildren = hasChildren;
    }

    get firstName() { return this._firstName; }
    set firstName(value) {
        if (typeof value !== 'string') value = String(value);
        this._firstName = value.trim().charAt(0).toUpperCase() + value.trim().slice(1).toLowerCase();
    }

    get lastName() { return this._lastName; }
    set lastName(value) {
        if (typeof value !== 'string') value = String(value);
        this._lastName = value.trim().charAt(0).toUpperCase() + value.trim().slice(1).toLowerCase();
    }

    get age() { return this._age; }
    set age(value) { this._age = +value; }

    get hasChildren() { return this._hasChildren; }
    set hasChildren(value) { this._hasChildren = Boolean(value); }

    get fullName() { return `${this.firstName} ${this.lastName}`; }

    remove() {
        const index = employees.indexOf(this);
        if (index === -1) {
            console.warn('Работник не найден в массиве employees');
            return;
        }
        employees.splice(index, 1);
        saveToStorage();
        renderAllEmployees();
    }
}

class Employee extends Worker {
    constructor(firstName, lastName, age, hasChildren, position, salary) {
        super(firstName, lastName, age, hasChildren);
        this.position = position;
        this.salary = salary;
    }

    get position() { return this._position; }
    set position(value) { this._position = value; }

    get salary() { return this._salary || 0; }
    set salary(value) { this._salary = +value || 0; }
}

class Plumber extends Employee {
    constructor(firstName, lastName, age, hasChildren, salary, grade = 1) {
        super(firstName, lastName, age, hasChildren, 'Слесарь', salary);
        this.grade = grade;
    }

    get grade() { return this._grade || 1; }
    set grade(value) {
        const num = +value;
        this._grade = (num >= 1 && num <= 6) ? Math.floor(num) : 1;
    }
}

class Driver extends Employee {
    constructor(firstName, lastName, age, hasChildren, salary, hasLicense = false, licenseCategories = '') {
        super(firstName, lastName, age, hasChildren, 'Водитель', salary);
        this.hasLicense = hasLicense;
        this.licenseCategories = licenseCategories;
    }

    get hasLicense() { return this._hasLicense || false; }
    set hasLicense(value) { this._hasLicense = Boolean(value); }

    get licenseCategories() { return this._licenseCategories || ''; }
    set licenseCategories(value) {
        if (typeof value !== 'string') value = String(value);
        this._licenseCategories = value.trim().toUpperCase();
    }
}

let employees = [];

function saveToStorage() {
    const data = employees.map(emp => {
        const base = {
            firstName: emp.firstName,
            lastName: emp.lastName,
            age: emp.age,
            hasChildren: emp.hasChildren,
            position: emp.position,
            salary: emp.salary
        };

        if (emp instanceof Plumber) {
            base.grade = emp.grade;
        }
        if (emp instanceof Driver) {
            base.hasLicense = emp.hasLicense;
            base.licenseCategories = emp.licenseCategories;
        }

        return base;
    });
    localStorage.setItem('employees', JSON.stringify(data));
}


function loadFromStorage() {
    const saved = localStorage.getItem('employees');
    if (saved) {
        try {
            const list = JSON.parse(saved);
            employees = list.map(item => {
                const {
                    firstName, lastName, age, hasChildren, position,
                    salary, grade, hasLicense, licenseCategories
                } = item;

                switch (position) {
                    case 'Слесарь':
                        return new Plumber(firstName, lastName, age, hasChildren, salary, grade);
                    case 'Водитель':
                        return new Driver(firstName, lastName, age, hasChildren, salary, hasLicense, licenseCategories);
                    default:
                        return null;
                }
            }).filter(Boolean);
        } catch (e) {
            console.warn('Ошибка загрузки', e);
            employees = [];
        }
    }
}

const form = document.getElementById('employeeForm');
const tbody = document.getElementById('employeesList');

const positionSelect = document.getElementById('position');
const hasLicenseCheckboxGroup = document.getElementById('hasLicenseGroup');
const hasLicenseCheckbox = document.getElementById('hasLicense');
const gradeGroup = document.getElementById('gradeGroup');
const gradeInput = document.getElementById('grade');
const licenseCategoriesGroup = document.getElementById('licenseCategoriesGroup');
const licenseCategoriesInput = document.getElementById('licenseCategories');

// Функция обновления видимости
function updateFormFields() {
    const position = positionSelect.value;
    const hasLicense = hasLicenseCheckbox.checked;

    // Показываем "Разряд", только если Слесарь
    gradeGroup.classList.toggle('hidden', position !== 'Слесарь');
    if (gradeGroup.classList.contains('hidden')) {
        gradeInput.removeAttribute('required');
    } else {
        gradeInput.setAttribute('required', 'required');
    }
    // Показываем "Права", только если Водитель
    const isDriver = (position === 'Водитель');
    hasLicenseCheckboxGroup.classList.toggle('hidden', position !== 'Водитель');
    hasLicenseCheckbox.disabled = !isDriver;
    if (!isDriver) {
        hasLicenseCheckbox.checked = false;
    }

    // Показываем "Категории", только если есть права
    licenseCategoriesGroup.classList.toggle('hidden', !(isDriver && hasLicense));
    if (licenseCategoriesGroup.classList.contains('hidden')) {
        licenseCategoriesInput.removeAttribute('required');
    } else {
        licenseCategoriesInput.setAttribute('required', 'required');
    }
}

positionSelect.addEventListener('change', updateFormFields);
hasLicenseCheckbox.addEventListener('change', updateFormFields);

updateFormFields();

loadFromStorage();
renderAllEmployees();

form.addEventListener('submit', function (e) {
    e.preventDefault();

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const age = Number(document.getElementById('age').value);
    const hasChildren = document.getElementById('hasChildren').checked;
    const position = document.getElementById('position').value;
    const salary = Number(document.getElementById('salary').value);

    const grade = position === 'Слесарь'
        ? Number(document.getElementById('grade').value)
        : undefined;

    const hasLicense = position === 'Водитель'
        ? document.getElementById('hasLicense').checked
        : undefined;

    const licenseCategories = (position === 'Водитель' && hasLicense)
        ? document.getElementById('licenseCategories').value
        : '';

    let employee;
    switch (position) {
        case 'Слесарь':
            employee = new Plumber(firstName, lastName, age, hasChildren, salary, grade);
            break;
        case 'Водитель':
            employee = new Driver(firstName, lastName, age, hasChildren, salary, hasLicense, licenseCategories);
            break;
        default:
            return;
    }

    employees.push(employee);
    saveToStorage();
    renderAllEmployees();
    form.reset();
    updateFormFields();
});

function renderAllEmployees() {
    if (!Array.isArray(employees)) employees = [];
    if (employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">Пока нет добавленных сотрудников</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    employees.forEach((emp, idx) => {
        const childrenText = emp.hasChildren ? '✅' : '❌';
        const licenseText = emp instanceof Driver
            ? (emp.hasLicense ? '✅' : '❌')
            : '—';

        const gradeText = emp instanceof Plumber ? `#${emp.grade}` : '—';
        const categoriesText = emp instanceof Driver ? (emp.licenseCategories || '—') : '—';

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${emp.firstName}</td>
            <td>${emp.lastName}</td>
            <td>${emp.age}</td>
            <td>${childrenText}</td>
            <td>${emp.position}</td>
            <td>${gradeText}</td>
            <td>${licenseText}</td>
            <td>${categoriesText}</td>
            <td>${emp.salary}</td>
            <td class="actions">
                <button class="btn-delete" data-index="${idx}">Удалить</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.getElementById('employeesList').addEventListener('click', function (e) {
    if (e.target.classList.contains('btn-delete')) {
        const index = Number(e.target.dataset.index);
        if (index >= 0 && index < employees.length) {
            const emp = employees[index];
            if (confirm(`Удалить ${emp.firstName} ${emp.lastName} (${emp.position})?`)) {
                emp.remove();
                saveToStorage();
                renderAllEmployees();
            }
        }
    }
});
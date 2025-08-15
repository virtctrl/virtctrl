
import { data, saveData, getData } from "./data.js";

let modalBody = document.querySelector(".modal-body");

// Функция для отображения формы создания ВМ
function showCreateForm() {
    document.getElementById('vm-table').style.display = 'none'; // Скрываем таблицу
    document.getElementById('createVmFormContainer').style.display = 'block'; // Показываем форму
}

// Функция для возврата к таблице
function showTable() {
    document.getElementById('createVmFormContainer').style.display = 'none'; // Скрываем форму
    document.getElementById('vm-table').style.display = 'block'; // Показываем таблицу
}

// Обработчик для кнопки "Back"
document.getElementById('backButton').addEventListener('click', function () {
    showTable(); // Возвращаемся к таблице
});

// Функция для поиска свободного IP-адреса
function getIP() {
    const usedIPs = data.vm.map(vm => vm.ip);
    const subnet = '172.16.1.';

    // Ищем первый свободный IP для подсети 24
    for (let i = 2; i <= 254; i++) {
        const ip = subnet + i;
        if (!usedIPs.includes(ip)) {
            return ip;
        }
    }

    return null; // Если свободных нет
}

// Функция возвращает id и name с инкрементом +1 
function getNameOrId(data, field) {
    // Получаем все значения указанного поля
    const allValues = data.vm.map(vm => vm[field]);

    if (field === 'id') {
        // Для ID находим максимальное значение и добавляем 1
        const maxID = Math.max(...allValues);
        return Number(maxID) + 1;
    } else if (field === 'name') {
        // Для name извлекаем числовую часть, находим максимум и добавляем 1
        let maxName = allValues[0];
        for (let i = 0; i < allValues.length; i++) {
            if (allValues[i] > maxName) {
                maxName = allValues[i];
            }
        }
        console.log(maxName);
        let vmName = maxName.slice(2);
        console.log(vmName);
        return `vm${Number(vmName) + 1}`;

    }
}

// Карточка в форме создания ВМ

// Для радиокнопок ОС
document.querySelectorAll('input[name="os"]').forEach(radio => {
    radio.addEventListener('change', function () {
        if (this.checked) {
            const osVersion = document.getElementById(`${this.value.toLowerCase()}Version`).value;
            document.getElementById('textos').textContent = `${this.value} ${osVersion}`;
        }
    });
});

// Для select с версиями ОС
document.querySelectorAll('[id$="Version"]').forEach(select => {
    select.addEventListener('change', function () {
        const selectedOs = document.querySelector('input[name="os"]:checked');
        if (selectedOs) {
            document.getElementById('textos').textContent = `${selectedOs.value} ${this.value}`;
        }
    });
});

// Показываем кластер в карточке
document.querySelectorAll('input[name="cluster"]').forEach(radio => {
    radio.addEventListener('change', function () {
        if (this.checked) {
            document.getElementById('textcluster').textContent = this.value;
        }
    });
});

// Показываем план в карточке
document.querySelectorAll('input[name="plan"]').forEach(radio => {
    radio.addEventListener('change', function () {
        if (this.checked) {
            document.getElementById('textplan').textContent = this.value;
        }
    });
});



// Обработчик для кнопки "Create" в форме
document.getElementById('btnCreate').addEventListener('click', function () {
    // Получаем выбранную ОС
    const os = document.querySelector('input[name="os"]:checked').value;
    let osVersion = document.getElementById(`${os.toLowerCase()}Version`).value;
    // Получаем select для выбранной ОС
    const fullOs = `${os} ${osVersion}`;
    // Тарифный план
    const plan = document.querySelector('input[name="plan"]:checked').value;
    // Узел кластера
    const node = document.getElementById('node').value;



    // Используем имя ВМ из формы
    let name = document.getElementById('vmName').value;
    if (name) {
        name = name;
    } else {
        name = getNameOrId(data, 'name');
    }
    let vmid = getNameOrId(data, 'id')
    const newVm = {
        id: vmid,
        name: name,
        owner: 'virtctrl',
        status: 'RUNNING',
        ip: getIP(),
        plan: plan,
        os: fullOs,
        node: node
    };

    data.vm.push(newVm); // Добавляем новую ВМ в данные

    // Сохраняем в localStorage
    saveData();

    // Добавляем в таблицу, но со статусом "CREATING"
    const creatingVM = { ...newVm, status: 'CREATING' };
    table.row.add(creatingVM).draw(false);
    //table.row.add(newVm).draw(); // Добавляем новую строку в таблицу https://datatables.net/reference/api/row.add()

    document.getElementById('createVmForm').reset(); // Очищаем форму - можно как вариант добавить еще кнопку очистики формы
    showTable(); // Возвращаемся к таблице
    let msg = `VM creating ID: ${creatingVM.id}`;
    createAlert(msg, 'info');
});

DataTable.defaults.layout = {
    topStart: null,
    bottomStart: null,
    topEnd: null,
    bottomEnd: 'paging'
};

// Удаляем по умолчанию используемые btn-secondary
DataTable.Buttons.defaults.dom.button.className = 'btn';

let table = new DataTable('#table-vm', {
    pageLength: 5,
    responsive: true,
    columnDefs: [
        {
            targets: 1,
            className: 'dt-body-center'
        }
    ],
    // Отключаем текст справа от выпадающего меню
    language: {
        lengthMenu: '_MENU_',
        // Убираем текст в форме поиска
        search: '_INPUT_',
        // Пагинация изменяем стрелочки на надпись

    },

    columns: [
        {
            // Чекбкос
            data: null,
            // Отключаем сортировку и поиск
            orderable: false,
            searchable: false,
            // Устанавливаем ширину по содержимому
            width: "3%",
            render: DataTable.render.select(), // Оставляем стандартный чекбокс
            createdCell: function (td, rowData) {
                $(td)
                    .addClass('vm-position')
                    .prepend(`<span class="vm-status vm-${rowData.status.toLowerCase()}"></span>`);

            }
        },
        { data: 'id' }, //width: "1%" },
        { data: 'name' },
        { data: 'owner' },
        { data: 'status' },
        { data: 'ip' },
        { data: 'plan' },
        { data: 'os' },
        { data: 'node' },
    ],
    data: data.vm,
    // Сортировка по ID
    order: [[1, 'asc']],
    select: {
        style: 'multi',
        selector: 'td:first-child',
        headerCheckbox: 'select-page',
        info: false
    },
    layout: {
        topEnd: {
            search: {
                placeholder: 'Search'
            }
        },
        bottomStart: {
            pageLength: {
                menu: [5, 10, 15, 25, 50],
            },
            info: {
                empty: 'Showing _START_ to _END_ of _TOTAL_ _ENTRIES-TOTAL_'
            },
        },
        // Статистика по ВМ
        bottom1: {
            div: {
                className: 'statistics mt-2', // Класс для стилизации
                html: `
                <p>
                    <b id="total-vm">0</b> <small>TOTAL</small> &nbsp;
                    <b id="running-vm">0</b> <small>RUNNING</small> &nbsp;
                    <b id="suspended-vm">0</b> <small>SUSPENDED</small> &nbsp;
                    <b id="stopped-vm">0</b> <small>STOPPED</small>
                </p>
            `
            }
        },
        topStart: {
            buttons: [
                {
                    text: 'Create  <i class="fa-solid fa-clone" style="vertical-align: middle; font-size: 15px;"></i>',
                    className: 'btn-sm btn-success text-nowrap me-2 rounded-1 mb-3',
                    action: function () {
                        showCreateForm(); // Показываем форму
                    },
                },
                {
                    // Кнопка обновления таблицы
                    text: '<i class="fa-solid fa-rotate" style="vertical-align: middle; font-size: 15px;"></i>',
                    className: 'btn btn-sm btn-light text-nowrap me-3 mb-3 rounded-1 btn-refresh',
                    action: function (e, dt, node, config) {
                        const btnIcon = node.get(0).querySelector('i');

                        // Добавляем анимацию вращения
                        btnIcon.classList.add('fa-spin');
                        node.prop('disabled', true);

                        console.log('Updating table...');

                        setTimeout(() => {
                            table.clear();
                            table.rows.add(data.vm).draw();
                            // Обновляем статистику ВМ
                            vmStatistic();

                            // Убираем вращение и включаем кнопку
                            btnIcon.classList.remove('fa-spin');
                            node.prop('disabled', false);

                        }, 400);
                    }
                },
                {
                    text: 'Start <i class="fa-solid fa-play" style="vertical-align: middle; font-size: 15px;"></i>',
                    className: 'btn btn-sm btn-primary text-nowrap me-3 mb-3 rounded-1 disabled',
                    action: function (e, dt, node, config) {
                        const stoppedVM = table.rows({ selected: true })
                            .data()
                            .toArray()
                            .filter(vm => vm.status === 'STOPPED');

                        // ID ВМ
                        const vmID = stoppedVM.map(vm => vm.id);
                        // Кнопка для открытия модального окна
                        showModal('staticbtnStart', `Do you want to start VM with ID: ${vmID}?`);
                    }
                },
                {
                    // Кнопка reboot
                    extend: 'collection',
                    text: 'Reboot <i class="fa-solid fa-rotate-right" style="vertical-align: middle; font-size: 15px;"></i>',
                    className: 'btn btn-sm btn-light btn-reboot text-nowrap me-3 mb-3 rounded-1 disabled',
                    buttons: [
                        {
                            text: 'Reboot',
                            action: function (e, dt, node, config) {
                                // Закрываем выпадающее меню
                                $('.dt-button-collection').hide();
                                let runningVM = table.rows({ selected: true })
                                    .data()
                                    .toArray()
                                    .filter(vm => vm.status === 'RUNNING');

                                // ID ВМ
                                let vmID = runningVM.map(vm => vm.id);
                                showModal('staticbtnReboot', `Do you want to reboot VM with ID: ${vmID}?`);
                            }
                        },
                        {
                            text: 'Reboot hard', // Пункт меню "Delete"
                            action: function (e, dt, node, config) {
                                // Закрываем выпадающее меню
                                $('.dt-button-collection').hide();
                                let runningVM = table.rows({ selected: true })
                                    .data()
                                    .toArray()
                                    .filter(vm => vm.status === 'RUNNING');

                                // ID ВМ
                                let vmID = runningVM.map(vm => vm.id);
                                showModal('staticbtnReboot', `Do you want to hard reboot VM with ID: ${vmID}?`);
                            }
                        },
                    ]
                },
                {
                    // Кнопка reboot
                    extend: 'collection',
                    text: 'Stop <i class="fa-solid fa-power-off" style="vertical-align: middle; font-size: 15px;"></i>',
                    className: 'btn btn-sm btn-light btn-reboot text-nowrap me-3 mb-3 rounded-1 disabled',
                    buttons: [
                        {
                            text: 'Stop',
                            action: function (e, dt, node, config) {
                                // Закрываем выпадающее меню
                                $('.dt-button-collection').hide();
                                const runningVM = table.rows({ selected: true })
                                    .data()
                                    .toArray()
                                    .filter(vm => vm.status === 'RUNNING');

                                // ID ВМ
                                const vmID = runningVM.map(vm => vm.id);
                                // Кнопка для открытия модального окна
                                showModal('staticbtnStop', `Do you want to stop VM with ID: ${vmID}?`);
                            }
                        },
                        {
                            text: 'Power off hard', // Пункт меню "Delete"
                            action: function (e, dt, node, config) {
                                // Закрываем выпадающее меню
                                $('.dt-button-collection').hide();
                                const runningVM = table.rows({ selected: true })
                                    .data()
                                    .toArray()
                                    .filter(vm => vm.status === 'RUNNING');

                                // ID ВМ
                                const vmID = runningVM.map(vm => vm.id);
                                // Кнопка для открытия модального окна
                                showModal('staticbtnStop', `Do you want to power off hard VM with ID: ${vmID}?`);
                            }
                        },
                    ]
                },
                /*
                {
                    text: 'Stop <i class="fa-solid fa-power-off">',
                    className: 'btn btn-sm btn-light btn-stop text-nowrap me-3 mb-3 rounded-1 disabled',
                    action: function (e, dt, node, config) {
                        const runningVM = table.rows({ selected: true })
                            .data()
                            .toArray()
                            .filter(vm => vm.status === 'RUNNING');

                        // ID ВМ
                        const vmID = runningVM.map(vm => vm.id);
                        // Кнопка для открытия модального окна
                        showModal('staticbtnStop', `Do you want to stop VM with ID: ${vmID}?`);
                    }
                },
                */
                {
                    // Кнопка delete
                    text: 'Delete <i class="fa-solid fa-trash" style="vertical-align: middle; font-size: 15px"></i>',
                    className: 'btn btn-sm btn-danger text-nowrap me-4 mb-3 rounded-1 disabled',
                    action: function (e, dt, node, config) {
                        let checkboxes = table.rows({ selected: true }).data().pluck('id').toArray();
                        showModal('staticBackdrop', `Do you want to delete VM with ID: ${checkboxes}?`);
                    }
                },

            ]
        },
    },

});

// Переход в параметры ВМ по клику
table.on('click', 'tbody tr', function (event) {
    if ($(event.target).closest('td').index() !== 0) {
        let data = table.row(this).data();
        if (data) {
            //window.location.href = `/vm/${data.id}`;
            window.location.href = `vm.html?id=${data.id}`;
        }
    }
});

// Функция для работы с модальными окнами
function showModal(modalId, message) {
    const modalElem = document.getElementById(modalId);
    const modalBody = modalElem.querySelector('.modal-body');

    modalBody.textContent = message;

    const modal = bootstrap.Modal.getOrCreateInstance(modalElem);
    modal.show();
}

// Активация кнопки Delete в зависимости от состояния чекбоксов
//table.on('select deselect', function () {
//    let checkboxes = table.rows({ selected: true }).count();
//    table.buttons('.btn-danger')[checkboxes > 0 ? 'enable' : 'disable']();
//});


// Активация кнопок в зависимости от состояния чекбоксов и статуса ВМ
table.on('select deselect', function () {
    const selected = table.rows({ selected: true }).data().toArray();
    const stateRunning = selected.some(row => row.status === 'RUNNING');
    const stateStopped = selected.some(row => row.status === 'STOPPED');

    //table.buttons('.btn-start')[stateStopped ? 'enable' : 'disable']();
    // Кнопка reboot
    table.buttons('.btn-reboot')[stateRunning ? 'enable' : 'disable']();
    // Кнопка  Stop
    table.buttons('.btn-stop')[stateRunning ? 'enable' : 'disable']();
    // Кнопка Delete
    table.buttons('.btn-danger')[selected.length > 0 ? 'enable' : 'disable']();
    // Кнопка Start
    table.buttons('.btn-primary')[stateStopped ? 'enable' : 'disable']();
});


// Кнопока модального окна подтверждения удаления ВМ
document.getElementById('confirmDelBtn').addEventListener('click', function () {
    let selected = table.rows({ selected: true });
    let selectedData = selected.data().toArray();
    let selectedIds = selectedData.map(vm => vm.id);

    // Удаляем строки из таблицы
    selected.remove().draw();

    // Удаляем ВМ из data.vm
    data.vm = data.vm.filter(vm => !selectedIds.includes(vm.id));

    // Обновляем localStorage
    saveData();
    // Принудительно деактивируем кнопку после удаления
    table.buttons('.btn-stop, .btn-danger, .btn-stop').disable();

    let msg = `VM deleted ID: ${selectedIds}`;
    createAlert(msg, 'secondary');

    // Закрываем модалку
    $('#staticBackdrop').modal('hide');
    vmStatistic();
});


// Обработчик кнопки "Start" в модальном окне
document.getElementById('confirmStartBtn').addEventListener('click', function () {
    // Получаем выбранные ВМ со статусом STOPPED
    const stoppedVM = table.rows({ selected: true })
        .data()
        .toArray()
        .filter(vm => vm.status === 'STOPPED');

    // ID ВМ
    const vmID = stoppedVM.map(vm => vm.id);

    // Обновляем данные в Locale storage
    data.vm.forEach(vm => {
        if (vmID.includes(vm.id)) {
            vm.status = 'RUNNING'; // Меняем статус в основном хранилище
        }
    });

    // Быстрое обновление таблицы (без полной перерисовки)
    table.rows().every(function () {
        const rowData = this.data();
        if (vmID.includes(rowData.id)) {
            this.data({ ...rowData, status: 'STARTING' }).draw(false);
        }
    });

    // Сохраняем в localStorage
    saveData();
    // Выключаем кнопки
    table.buttons('.btn-stop, .btn-danger, .btn-primary').disable();
    createAlert(`VM starting ID: ${vmID}`, 'warning');

    bootstrap.Modal.getInstance('#staticbtnStart').hide();
});


// Обработчик кнопки "Reboot" в модальном окне
document.getElementById('confirmRebootBtn').addEventListener('click', function () {
    // Получаем выбранные ВМ со статусом RUNNING
    const runningVM = table.rows({ selected: true })
        .data()
        .toArray()
        .filter(vm => vm.status === 'RUNNING');

    // ID ВМ
    const vmID = runningVM.map(vm => vm.id);

    // Быстрое обновление таблицы (без полной перерисовки)
    table.rows().every(function () {
        const rowData = this.data();
        if (vmID.includes(rowData.id)) {
            this.data({ ...rowData, status: 'REBOOTING' }).draw(false);
            //Получаем первую ячейку
            const td = $(this.node()).find('td').eq(0);

            // Очищаем от старого маркера (если есть)
            td.find('.vm-status').remove();

            // Добавляем новый маркер
            td.prepend('<span class="vm-status vm-progress"></span>');
        }

    });

    // Выключаем кнопки
    table.buttons('.btn-stop, .btn-reboot, .btn-danger').disable();
    createAlert(`VM reboot ID: ${vmID}`, 'warning');
    bootstrap.Modal.getInstance('#staticbtnReboot').hide();
});


// Обработчик кнопки "Stop" в модальном окне
document.getElementById('confirmStopBtn').addEventListener('click', function () {
    // Получаем выбранные ВМ со статусом RUNNING
    const runningVM = table.rows({ selected: true })
        .data()
        .toArray()
        .filter(vm => vm.status === 'RUNNING');

    // ID ВМ
    const vmID = runningVM.map(vm => vm.id);

    // Обновляем данные в Locale storage
    data.vm.forEach(vm => {
        if (vmID.includes(vm.id)) {
            vm.status = 'STOPPED'; // Меняем статус в основном хранилище
        }
    });

    // Быстрое обновление таблицы (без полной перерисовки)
    table.rows().every(function () {
        const rowData = this.data();
        if (vmID.includes(rowData.id)) {
            this.data({ ...rowData, status: 'SHUTTING DOWN' }).draw(false);
        }
    });

    // Сохраняем в localStorage
    saveData();
    // Выключаем кнопки
    table.buttons('.btn-stop, .btn-danger').disable();
    createAlert(`VM stopped ID: ${vmID}`, 'warning');
    bootstrap.Modal.getInstance('#staticbtnStop').hide();
});


// Функция для создания алерта
function createAlert(message, type) {
    // Создаем элемент div для алерта
    let div = document.createElement('div');
    div.classList.add("alert", `alert-${type}`, "alert-dismissible", "fade", "show");
    div.role = "alert";
    div.innerHTML = `
    ${message} 
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Добавляем алерт в контейнер
    let divAlert = document.getElementById('bottom-alert');
    divAlert.appendChild(div);

    // Получаем экземпляр алерта и закрываем его через 5 секунд
    const alert = bootstrap.Alert.getOrCreateInstance(div);
    setTimeout(() => {
        alert.close();
    }, 5000);
}

// Статистика по ВМ
function vmStatistic() {
    let totalVm = table.rows().data().length;
    let stoppedVm = table.rows().data().filter(vm => vm.status == 'STOPPED').length;
    let runningVm = table.rows().data().filter(vm => vm.status == 'RUNNING').length;
    let suspendedVm = table.rows().data().filter(vm => vm.status == 'SUSPENDED').length;

    document.getElementById('total-vm').innerText = totalVm;
    document.getElementById('stopped-vm').innerText = stoppedVm;
    document.getElementById('running-vm').innerText = runningVm;
    document.getElementById('suspended-vm').innerText = suspendedVm;


}

vmStatistic();


// Добавить кнопки - reboot и migrate


import {data, saveData, getData} from "./data.js";

console.log(data);

// Получаем ID ВМ из URL
const id = new URLSearchParams(window.location.search).get("id");

// Достаем данные из localStorage
//data = JSON.parse(localStorage.getItem("virtctrlData") || "{}");
const vm = data.vm?.find(vm => vm.id === id);

// Отображаем инфо о ВМ
const container = document.getElementById('vm-info');
if (vm) {
    container.innerHTML = `
        <p><strong>ID:</strong> ${vm.id}</p>
        <p><strong>Name:</strong> ${vm.name}</p>
        <p><strong>Status:</strong> ${vm.status}</p>
        <p><strong>IP:</strong> ${vm.ip}</p>
        <p><strong>Plan:</strong> ${vm.plan}</p>
        <p><strong>OS:</strong> ${vm.os}</p>
        <p><strong>Node:</strong> ${vm.node}</p>
    `;
} else {
    container.innerHTML = `<div class="alert alert-danger">VM not found</div>`;
}

// Генерация временных меток (timestamp) за последние 24 часа, шаг — 30 минут
function generateTimestamps24h() {
    const now = new Date(); // Текущая дата и время
    const start = new Date(now); // Копируем текущее время
    start.setHours(now.getHours() - 23, 0, 0, 0); // Сдвигаем на 23 часа назад и обнуляем минуты/секунды

    const timestamps = []; // Массив временных меток
    for (let i = 0; i <= 48; i++) { // 48 шагов по 30 минут = 24 часа
        const ts = new Date(start.getTime() + i * 30 * 60 * 1000); // Каждые 30 минут
        timestamps.push(ts); // Добавляем в массив
    }
    return timestamps;
}

// Генерация случайных данных для каждого timestamp (в будущем заменишь на fetch к API)
function generateData(timestamps, maxValue) {
    return timestamps.map(time => ({
        x: time,                         // Время (ось X)
        y: Math.floor(Math.random() * maxValue) // Случайное значение до maxValue (ось Y)
    }));
}

// Настройки форматирования времени для оси X и всплывающих подсказок
const timeFormat = {
    displayFormats: {
        hour: 'H:mm',   // Формат для часа — 0:00, 13:30 и т.п.
        minute: 'H:mm'  // Формат для минут
    },
    tooltipFormat: 'H:mm' // Формат всплывающей подсказки
};

// Функция, возвращающая общие настройки графика
function getOptions(label, maxY) {
    const now = Date.now(); // Текущий момент времени в миллисекундах

    return {
        responsive: true,       // Адаптация под размер контейнера
        animation: false,       // Отключаем анимации (ускоряет отрисовку)
        elements: {
            point: { radius: 0 } // Убираем точки на линиях (чистый график)
        },
        scales: {
            x: {
                type: 'time',      // Ось X — временная
                time: timeFormat,  // Используем наши настройки формата времени
                min: now - 6 * 60 * 60 * 1000, // Показываем только последние 6 часов (в миллисекундах)
                max: now,          // До текущего момента
                ticks: {
                    autoSkip: true,   // Пропускать метки, если их слишком много
                    maxRotation: 0    // Не поворачивать подписи
                }
            },
            y: {
                beginAtZero: true,     // Начало оси Y с нуля
                max: maxY,             // Максимальное значение по Y
                ticks: {
                    stepSize: maxY / 4 // Количество делений (четвертями)
                }
            }
        },
        plugins: {
            legend: { display: false }, // Скрыть легенду (название графика)
            zoom: { // Подключаем возможность масштабирования и прокрутки
                pan: {
                    enabled: true,  // Разрешить панорамирование (прокрутка)
                    mode: 'x',      // Только по оси X
                    modifierKey: 'ctrl' // Работает только при зажатом Ctrl
                },
                zoom: {
                    wheel: { enabled: true }, // Масштабирование колесиком
                    pinch: { enabled: true }, // Масштабирование пальцами (на тачпадах/моб.)
                    mode: 'x'                 // Только по оси X
                }
            }
        }
    };
}

// Генерируем временные метки
const timestamps = generateTimestamps24h();

// Генерируем данные по каждой метрике, указав максимальные значения
const cpuData = generateData(timestamps, 100);    // CPU: 0–100%
const ramData = generateData(timestamps, 1024);   // RAM: 0–1024 MB
const netData = generateData(timestamps, 800);    // Net: 0–800 Kbps
const diskData = generateData(timestamps, 200);   // Disk: 0–200 MB/s

// Создаём график CPU
new Chart(document.getElementById('cpuChart'), {
    type: 'line',
    data: {
        datasets: [{
            data: cpuData,         // Наши данные
            borderColor: '#0d6efd',// Цвет линии (синий)
            fill: false,           // Без заливки под графиком
            tension: 0.3           // Скругление линии
        }]
    },
    options: getOptions('CPU', 100) // Подключаем опции
});

// Создаём график RAM
new Chart(document.getElementById('ramChart'), {
    type: 'line',
    data: {
        datasets: [{
            data: ramData,
            borderColor: '#20c997', // Бирюзовый
            fill: false,
            tension: 0.3
        }]
    },
    options: getOptions('RAM', 1024)
});

// Создаём график сети
new Chart(document.getElementById('netChart'), {
    type: 'line',
    data: {
        datasets: [{
            data: netData,
            borderColor: '#fd7e14', // Оранжевый
            fill: false,
            tension: 0.3
        }]
    },
    options: getOptions('Net', 1000)
});

// Создаём график диска
new Chart(document.getElementById('diskChart'), {
    type: 'line',
    data: {
        datasets: [{
            data: diskData,
            borderColor: '#dc3545', // Красный
            fill: false,
            tension: 0.3
        }]
    },
    options: getOptions('Disk', 200)
});

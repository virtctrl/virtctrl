// Модуль инициализирующий начальные данные, получение и сохранение данных

let data;

(function () {
    // Проверяем есть ли данные в localStorage
    let virtctrlData = JSON.parse(localStorage.getItem('virtctrlData'));
    if (virtctrlData) {
        data = virtctrlData;
    } else {
        data = {
            "version": "0.1",
            "nodes": [{
                "id": "1",
                "name": "kvm-nvme1.virtctrl.com",
                "ip": "172.16.1.254",
                "status": "CONNECTED",
                "cpu": "20",
                "ram": "128GB",
                "storage": "3,5TB"

            },
            {
                "id": "2",
                "name": "kvm-nvme2.virtctrl.com",
                "ip": "172.16.1.253",
                "status": "CONNECTED",
                "cpu": "20",
                "ram": "128GB",
                "storage": "3,5TB"
            }],
            "vm": [{
                "id": "1",
                "name": "vm1001",
                "owner": "virtctrl",
                "status": "STOPPED",
                "ip": "172.16.1.2",
                "plan": "VPS 1",
                "os": "Debian 12",
                "node": "kvm-nvme1.virtctrl.com"
            },
            {
                "id": "2",
                "name": "vm1002",
                "owner": "virtctrl",
                "status": "RUNNING",
                "ip": "172.16.1.3",
                "plan": "VPS 1",
                "os": "Almalinux 8",
                "node": "kvm-nvme1.virtctrl.com"
            },
            {
                "id": "3",
                "name": "vm1003",
                "owner": "virtctrl",
                "status": "RUNNING",
                "ip": "172.16.1.4",
                "plan": "VPS 1",
                "os": "Debian 12",
                "node": "kvm-nvme1.virtctrl.com"
            },
            {
                "id": "4",
                "name": "vm1004",
                "owner": "virtctrl",
                "status": "STOPPED",
                "ip": "172.16.1.12",
                "plan": "VPS 1",
                "os": "Centos Stream 9",
                "node": "kvm-nvme1.virtctl.com"
            }]
        };
    }
})();

function saveData() {
    localStorage.setItem("virtctrlData", JSON.stringify(data));
}

function getData() {
    data = localStorage.getItem("virtctrlData");
    return data ? JSON.parse(data) : { version: "0.1", vm: [] };
}

export {data, saveData, getData}
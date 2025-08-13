import subprocess

ipdb_isp = [{"iptype":"alias","netmask":"255.255.255.0","gateway":"178.57.219.254","range":"178.57.219.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.183.14.254","range":"95.183.14.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"178.57.221.254","range":"178.57.221.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"178.57.223.254","range":"178.57.223.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"185.87.195.254","range":"185.87.195.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"185.87.196.254","range":"185.87.196.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"185.22.233.254","range":"185.22.233.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"185.87.197.254","range":"185.87.197.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"185.87.198.254","range":"185.87.198.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.181.229.254","range":"95.181.229.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.181.228.254","range":"95.181.228.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.181.227.254","range":"95.181.227.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.181.231.254","range":"95.181.231.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.181.225.254","range":"95.181.225.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"217.144.96.254","range":"217.144.96.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"217.144.97.254","range":"217.144.97.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"217.144.99.254","range":"217.144.99.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"95.183.15.254","range":"95.183.15.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"217.144.100.254","range":"217.144.100.0\/24"},{"iptype":"alias","netmask":"255.255.255.0","gateway":"217.144.101.254","range":"217.144.101.0\/24"}]

mgrctl = '/usr/local/mgr5/sbin/mgrctl'
manager = '-m'
ispmgr = 'ispmgr'
func = 'ipdb.edit'
isprange = 'range='
isptype = 'iptype=alias'
ispnetmask = 'netmask='
ispgateway = 'gateway='
sok = 'sok=ok'
for ipdb in ipdb_isp:
    result = subprocess.run([mgrctl, manager, ispmgr, func, isprange + ipdb['range'], isptype, ispnetmask + ipdb['netmask'], ispgateway + ipdb['gateway'], sok], stdout=subprocess.PIPE, encoding='utf-8')


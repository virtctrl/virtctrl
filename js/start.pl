sub start_vps {
    my $vps_id = shift;

    my $vmm = Sys::Virt->new;
    my $vps = $vmm->get_domain_by_name($vps_id) or warn "$!";
    eval { $vps->create; };
    exit 1 if $@;

    my $is_windows;
    my $template;
    my $agentstatus = check_qemu_agent($product_id);
    while (($agentstatus != 0) && ($currenttry < $maxretry)) {
        print "cant connect to qemu agent\n";
        $currenttry++;
        sleep(10);
        $agentstatus = check_qemu_agent($product_id);
    }

    if ($agentstatus == 0) {
        eval {
            my $os_info = encode_json({ execute => "guest-get-osinfo" });
            my $os = decode_json(qx{/usr/bin/virsh qemu-agent-command '$product_id' '$os_info' 2>/dev/null});
            $is_windows = 1 if $os->{return}{name} =~ /Microsoft Windows/;
            $template = "ssd-windows";
        };
    }

    if (hostname() =~ /kvm-hv/ || $is_windows) {
	    exec_system("virsh domtime $vps_id --now", $debug);
    }
}
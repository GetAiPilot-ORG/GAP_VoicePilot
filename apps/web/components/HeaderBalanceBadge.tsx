"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Zap } from "@/components/ui/icons";
import { getBillingDataAction } from "@/app/actions/billing";

export default function HeaderBalanceBadge() {
  const [balance, setBalance] = useState<number | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadBalance() {
      try {
        const data = await getBillingDataAction();
        if (isMounted) {
          setBalance(Math.floor(data.balance || 0));
          const expired = Boolean(
            data.subscription &&
            new Date(data.subscription.current_period_end).getTime() <= Date.now()
          );
          setIsExpired(expired);
        }
      } catch (e) {
        if (isMounted) setBalance(0);
      }
    }
    loadBalance();

    // Poll every 15 seconds to keep header balance live
    const interval = setInterval(loadBalance, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <Link
      href="/dashboard/billing"
      title={isExpired ? "Plan expired. Click to renew" : "View plans & billing"}
      className={`inline-flex h-9 items-center gap-2 px-3 rounded-[10px] border text-[13px] transition-colors group cursor-pointer ${
        isExpired
          ? "bg-rose-50/70 hover:bg-rose-50 border-rose-200/80 text-rose-900"
          : "bg-white hover:bg-[#f8f9fa] border-black/[0.08] hover:border-black/15 text-neutral-900"
      }`}
    >
      <Zap
        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
          isExpired ? "text-rose-600" : "text-neutral-400 group-hover:text-black"
        }`}
      />
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span className={isExpired ? "text-rose-700 font-medium" : "text-neutral-500 font-normal"}>
          Balance
        </span>
        <span className="tabular-nums font-semibold tracking-tight text-black">
          {balance === null ? "—" : `${balance.toLocaleString()} min`}
        </span>
        {isExpired && (
          <span className="ml-0.5 px-1.5 py-0.5 rounded-[5px] bg-rose-100 text-rose-800 text-[10px] font-semibold uppercase tracking-wider">
            Expired
          </span>
        )}
      </span>
    </Link>
  );
}

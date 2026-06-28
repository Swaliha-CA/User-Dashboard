import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, ShieldCheck, ShieldOff } from "lucide-react";
import type { Order } from "@/types";
import { Card } from "@/components/ui/Primitives";

function CopyableField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="rounded-md border border-border bg-muted/40 p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 flex items-center gap-2">
        <code
          className="flex-1 text-sm font-mono font-medium text-foreground break-all select-all"
          onClick={(e) => {
            const r = document.createRange();
            r.selectNodeContents(e.currentTarget);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(r);
          }}
        >
          {value}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          {copied ? (
            <Check className="h-4 w-4 text-success" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export function OrderQrCard({ order }: { order: Order }) {
  const used = order.qr.used || order.status === "COMPLETED";
  const cancelled = order.status === "CANCELLED";
  const invalid = used || cancelled;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          {invalid ? (
            <ShieldOff className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-primary" />
          )}
          <h2 className="font-display font-semibold">Pickup QR</h2>
        </div>
        <span
          className={`text-[11px] font-medium px-2 py-1 rounded-full border ${
            invalid
              ? "border-border bg-muted text-muted-foreground"
              : "border-success/30 bg-success/10 text-success"
          }`}
        >
          {cancelled ? "Cancelled" : used ? "Used" : "Active"}
        </span>
      </div>

      <div className="flex flex-col items-center">
        <div
          className={`relative rounded-lg border border-border bg-white p-3 ${
            invalid ? "opacity-50" : ""
          }`}
        >
          <QRCodeSVG
            value={order.qr.payload}
            size={208}
            level="M"
            marginSize={0}
          />
          {invalid && (
            <div className="absolute inset-0 grid place-items-center">
              <span className="rounded-md bg-foreground/80 text-background text-xs font-semibold px-3 py-1.5">
                {cancelled ? "QR cancelled" : "This QR has already been used."}
              </span>
            </div>
          )}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground text-center max-w-xs">
          Show this QR at the canteen counter. If scanning is unavailable, share
          the Order ID or Token below.
        </p>
      </div>

      <div className="grid gap-2 mt-5">
        <CopyableField label="Order ID" value={order.id} />
        <CopyableField label="Token" value={order.token} />
        <CopyableField label="QR ID" value={order.qr.qrId} />
      </div>
    </Card>
  );
}

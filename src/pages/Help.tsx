import { useEffect, useState } from "react";
import { ChevronDown, Clock, Mail, Phone } from "lucide-react";
import { canteenService } from "@/services/canteenService";
import type { CanteenInfo } from "@/types";
import { Card } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";

function HelpPage() {
  const [info, setInfo] = useState<CanteenInfo | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    void canteenService.getInfo().then(setInfo);
  }, []);

  return (
    <div>
      <PageHeader
        title="Help & Support"
        description="Reach the canteen team or find answers to common questions."
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <ContactCard
          icon={Phone}
          label="Call us"
          value={info?.phone ?? "—"}
          href={info ? `tel:${info.phone.replace(/\s/g, "")}` : undefined}
        />
        <ContactCard
          icon={Mail}
          label="Email"
          value={info?.email ?? "—"}
          href={info ? `mailto:${info.email}` : undefined}
        />
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-primary" />
            <p className="font-display font-semibold">Working hours</p>
          </div>
          <ul className="space-y-1.5 text-sm">
            {info?.workingHours.map((w) => (
              <li key={w.day} className="flex justify-between gap-2">
                <span className="text-muted-foreground">{w.day}</span>
                <span className="text-foreground font-medium">{w.hours}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-display font-semibold mb-4">Frequently asked questions</h2>
        <div className="divide-y divide-border">
          {info?.faqs.map((f, i) => {
            const open = openIdx === i;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="w-full flex items-center justify-between gap-3 py-4 text-left"
                >
                  <span className="font-medium text-sm">{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="pb-4 text-sm text-muted-foreground leading-relaxed">
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <Card className="p-5 hover:shadow-elevated transition-shadow h-full">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-medium text-foreground truncate">{value}</p>
        </div>
      </div>
    </Card>
  );
  return href ? <a href={href}>{inner}</a> : inner;
}

export default HelpPage;

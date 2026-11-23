import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, CircleSlash, XCircle } from "lucide-react";
import { ButtonLink, Card, Container, Spinner } from "@/components/ui";
import { formatPrice } from "@/lib/format";

// SSLCommerz -> backend -> redirects here with transactionId, amount and message.
const VARIANTS = {
  success: {
    icon: CheckCircle2,
    color: "text-emerald-600", bg: "bg-emerald-50",
    title: "Payment successful",
    text: "Your booking is confirmed. We have emailed the invoice to you.",
  },
  fail: {
    icon: XCircle,
    color: "text-rose-600", bg: "bg-rose-50",
    title: "Payment failed",
    text: "We could not complete your payment, and no money was taken. Please try booking again.",
  },
  cancel: {
    icon: CircleSlash,
    color: "text-amber-600", bg: "bg-amber-50",
    title: "Payment cancelled",
    text: "You cancelled the payment, so the booking was not confirmed.",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((status) => ({ status }));
}

export default function PaymentResultPage(props: PageProps<"/payment/[status]">) {
  return (
    <div className="flex flex-1 bg-sand">
      <Container className="flex flex-1 items-center justify-center py-16">
        <Suspense fallback={<Spinner />}>
          <Result params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function Result({
  params,
  searchParams,
}: {
  params: Promise<{ status: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { status } = await params;
  if (!(status in VARIANTS)) notFound();
  const v = VARIANTS[status as keyof typeof VARIANTS];
  const sp = await searchParams;
  const transactionId = typeof sp.transactionId === "string" ? sp.transactionId : undefined;
  const amount = typeof sp.amount === "string" ? Number(sp.amount) : NaN;
  const Icon = v.icon;

  return (
    <Card className="w-full max-w-md p-8 text-center">
      <span className={`mx-auto grid size-20 place-items-center rounded-3xl ${v.bg}`}><Icon className={`size-10 ${v.color}`} /></span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">{v.title}</h1>
      <p className="mt-2 text-slate-600">{v.text}</p>
      {(transactionId || !Number.isNaN(amount)) && (
        <dl className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70 text-left text-sm">
          {transactionId && (
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Transaction ID</dt>
              <dd className="break-all font-mono text-slate-900">{transactionId}</dd>
            </div>
          )}
          {!Number.isNaN(amount) && (
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-semibold text-slate-900">{formatPrice(amount)}</dd>
            </div>
          )}
        </dl>
      )}
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/tours" variant={status === "success" ? "outline" : "primary"}>
          {status === "success" ? "Explore more tours" : "Back to tours"}
        </ButtonLink>
        <ButtonLink href="/" variant="ghost">Home</ButtonLink>
      </div>
    </Card>
  );
}

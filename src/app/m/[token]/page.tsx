import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { boxByManage, site } from "@/lib/boxes";
import { upiPayload } from "@/lib/payments/upi";
import { moderate, startRevealFee } from "../../actions";
import AutoRefresh from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";

export default async function Manage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const box = await boxByManage(token);
  if (!box) notFound();

  const { data: posts } = await db().from("contributions").select("id,author_name,kind,body,status").eq("box_id", box.id).neq("status", "hidden").order("created_at");
  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const { data: intent } = await db()
    .from("payments").select("amount_minor").eq("box_id", box.id).eq("purpose", "reveal_fee").eq("status", "pending").gte("created_at", since)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const qr = intent ? await QRCode.toDataURL(upiPayload(process.env.PLATFORM_UPI_ID ?? "", intent.amount_minor)) : null;
  const pending = (posts ?? []).filter((p) => p.status === "pending");
  const approved = (posts ?? []).filter((p) => p.status === "approved");

  return (
    <main className="wrap">
      <h1 className="mega">Manage {box.recipient_name}’s {String(box.occasion).toLowerCase()}</h1>
      <div className="card">
        <label>Share link (send to contributors)<input readOnly value={`${site()}/b/${box.share_token}`} /></label>
        <label>Manage link (keep secret, works any time)<input readOnly value={`${site()}/m/${token}`} /></label>
      </div>

      <div className="card">
        <b>Reveal</b>
        {box.reveal_status === "locked" ? (
          qr ? (
            <>
              <AutoRefresh />
              <span>Pay exactly ₹{(Number(intent!.amount_minor) / 100).toFixed(2)} so we can match it.</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="qr" src={qr} alt="UPI QR code" />
              <span className="tag">Checking for your payment…</span>
            </>
          ) : (
            <form action={startRevealFee.bind(null, token)}><button className="r" type="submit">Unlock the reveal for ₹149</button></form>
          )
        ) : (
          <span>Unlocked. Reveals {new Date(box.reveal_at).toLocaleString()}.</span>
        )}
      </div>

      <div className="card">
        <b>Waiting for approval ({pending.length})</b>
        {pending.map((p) => (
          <div key={p.id} className="post">
            <b>{p.author_name}</b> <span className="tag">{p.kind}</span>
            <div>{p.body}</div>
            <div className="row">
              <form action={moderate.bind(null, token, p.id, "approved")}><button className="r" type="submit">Approve</button></form>
              <form action={moderate.bind(null, token, p.id, "hidden")}><button type="submit">Hide</button></form>
            </div>
          </div>
        ))}
      </div>
      <div className="card"><b>Approved ({approved.length})</b>{approved.map((p) => <div key={p.id} className="post"><b>{p.author_name}</b>: {p.body}</div>)}</div>
    </main>
  );
}

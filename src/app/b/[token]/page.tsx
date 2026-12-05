import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { boxByShare } from "@/lib/boxes";
import { addContribution } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Share({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { token } = await params;
  const { sent } = await searchParams;
  const box = await boxByShare(token);
  if (!box) notFound();
  const { data: posts } = await db()
    .from("contributions")
    .select("id,author_name,kind,body")
    .eq("box_id", box.id)
    .eq("status", "approved")
    .order("created_at");
  const revealed = box.reveal_status !== "locked" && new Date(box.reveal_at) <= new Date();

  return (
    <main className="wrap">
      <h1 className="mega">{box.recipient_name}’s {String(box.occasion).toLowerCase()}</h1>
      <p className="mu">{revealed ? "The reveal is open." : `Reveals ${new Date(box.reveal_at).toLocaleString()}.`}</p>
      {sent && <div className="card">Sent. The organizer approves it before it shows.</div>}
      <form action={addContribution.bind(null, token)} className="card">
        <label>Your name<input name="name" required maxLength={40} /></label>
        <label>Type<select name="kind"><option value="text">Message</option><option value="meme">Meme caption</option></select></label>
        <label>Message<textarea name="body" required maxLength={280} rows={3} /></label>
        <button className="r" type="submit">Add to the box</button>
      </form>
      <div className="card">
        {(posts ?? []).length === 0 && <span className="mu">No messages yet.</span>}
        {(posts ?? []).map((p) => (
          <div key={p.id} className="post">
            <b>{p.author_name}</b> <span className="tag">{p.kind}</span>
            <div>{p.body}</div>
          </div>
        ))}
      </div>
    </main>
  );
}

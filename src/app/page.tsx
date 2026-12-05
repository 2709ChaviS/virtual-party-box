import { createBox } from "./actions";

export default function Home() {
  return (
    <main className="wrap">
      <h1 className="mega">One link. Twenty friends. <mark>One very loud</mark> midnight.</h1>
      <p className="mu">Memes, voice notes and a gift jar, wrapped into one reveal. No app. No sign-up.</p>
      <form action={createBox} className="card">
        <label>Who is it for?<input name="recipient" required maxLength={60} /></label>
        <label>Occasion
          <select name="occasion">
            <option>Birthday</option><option>Join anniversary</option><option>Mod appreciation</option><option>Farewell</option>
          </select>
        </label>
        <label>Reveal time<input name="revealAt" type="datetime-local" required /></label>
        <label>UPI ID that receives the gift<input name="upi" placeholder="name@bank" /></label>
        <button className="r" type="submit">Create box</button>
        <span className="tag">Collecting is free. Unlocking the reveal costs ₹149, paid once.</span>
      </form>
    </main>
  );
}

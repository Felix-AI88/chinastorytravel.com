"use client";
import Link from "next/link";
import { useState } from "react";

export function SampleBudget({price,slug}:{price:number;slug:string}) {
  const [count,setCount] = useState(2);
  return <section className="mt-12 space-y-4 bg-pine p-6 text-white">
    <h2 className="text-[30px]">Sample trip budget · USD</h2>
    <label className="block">Adults sharing double or twin rooms
      <select className="field mt-2 bg-white text-ink" value={count} onChange={e=>setCount(Number(e.target.value))}>
        {[2,4,6].map(n=><option key={n} value={n}>{n} adults · {n/2} {n===2?"room":"rooms"}</option>)}
      </select>
    </label>
    <p aria-live="polite" className="text-xl">{count} × ${price.toLocaleString("en-US")} = <strong>${(price*count).toLocaleString("en-US")}</strong></p>
    <p>This example uses the sample starting price per person. Your actual quote depends on dates, rooms and group size. International flights and insurance are extra.</p>
    <a href="#included" className="block underline">See inclusions and exclusions</a>
    <Link className="btn-gold" href={`/get-a-quote?tour=${slug}&adults=${count}`}>Request an itemized quote</Link>
  </section>;
}

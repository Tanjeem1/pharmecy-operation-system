"""Read-only admin view of customer orders, protected by an ADMIN_TOKEN.

* If ADMIN_TOKEN is not set on the server, the admin endpoints are disabled (503).
* The page at /admin asks for the token; the token is sent in the X-Admin-Token header.
"""
import os
import secrets

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from fastapi.responses import HTMLResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Order

router = APIRouter(tags=["admin"])


def require_admin(x_admin_token: str | None = Header(default=None)) -> None:
    expected = os.getenv("ADMIN_TOKEN", "")
    if not expected:
        raise HTTPException(status_code=503, detail="Admin is not configured. Set ADMIN_TOKEN on the server.")
    if not x_admin_token or not secrets.compare_digest(x_admin_token, expected):
        raise HTTPException(status_code=401, detail="Wrong admin token")


@router.get("/api/admin/orders", dependencies=[Depends(require_admin)])
def list_orders(limit: int = Query(200, ge=1, le=1000), db: Session = Depends(get_db)) -> dict:
    orders = db.scalars(
        select(Order)
        .options(selectinload(Order.items), selectinload(Order.branch))
        .order_by(Order.id.desc())
        .limit(limit)
    ).all()
    return {
        "count": len(orders),
        "orders": [
            {
                "id": o.id,
                "created_at": o.created_at,
                "branch": o.branch.name,
                "customer_name": o.customer_name,
                "address": o.address,
                "mobile": o.mobile,
                "status": o.status,
                "items": [
                    {"name": i.product_name, "quantity": i.quantity, "unit_price_bdt": i.unit_price_bdt}
                    for i in o.items
                ],
                "total_bdt": sum(i.quantity * i.unit_price_bdt for i in o.items),
            }
            for o in orders
        ],
    }


PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>JIM Pharmacy · Orders</title>
<style>
 body{font:15px/1.45 system-ui,sans-serif;margin:0;background:#f3f6f5;color:#14211d}
 main{max-width:1100px;margin:0 auto;padding:20px}
 h1{font-size:22px;margin:0 0 12px}
 .bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
 input,button{font:inherit;padding:8px 12px;border-radius:6px;border:1px solid #b9c7c2}
 button{background:#0f766e;color:#fff;border-color:#0f766e;cursor:pointer}
 #msg{margin:8px 0;color:#9b1c1c}
 .card{background:#fff;border:1px solid #d5dfdb;border-radius:8px;padding:12px 14px;margin-bottom:10px}
 .top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:600}
 .meta{color:#4b5d57;font-size:13px;margin:4px 0}
 table{width:100%;border-collapse:collapse;margin-top:6px;font-size:14px}
 td,th{text-align:left;padding:3px 6px;border-bottom:1px solid #eef2f0}
</style></head><body><main>
<h1>JIM Pharmacy · Orders</h1>
<div class="bar">
 <input id="token" type="password" placeholder="Admin token" autocomplete="off">
 <button id="load">Load orders</button>
</div>
<div id="msg"></div><div id="list"></div>
</main>
<script>
const $ = (id) => document.getElementById(id);
$("token").value = sessionStorage.getItem("adminToken") || "";
function el(tag, text, cls){ const e=document.createElement(tag); if(text!==undefined) e.textContent=text; if(cls) e.className=cls; return e; }
async function load(){
  $("msg").textContent = ""; $("list").replaceChildren();
  const token = $("token").value.trim();
  const res = await fetch("/api/admin/orders", { headers: { "X-Admin-Token": token } });
  const data = await res.json().catch(() => ({}));
  if(!res.ok){ $("msg").textContent = data.detail || ("Error " + res.status); return; }
  sessionStorage.setItem("adminToken", token);
  $("list").append(el("p", data.count + " order(s), newest first"));
  for(const o of data.orders){
    const card = el("div", undefined, "card");
    const top = el("div", undefined, "top");
    top.append(el("span", "#" + o.id + " · " + o.customer_name), el("span", "৳" + o.total_bdt));
    card.append(top);
    card.append(el("div", o.branch + " · " + new Date(o.created_at).toLocaleString() + " · " + o.status, "meta"));
    card.append(el("div", "Mobile: " + o.mobile + " · Address: " + o.address, "meta"));
    const t = el("table");
    for(const i of o.items){
      const r = el("tr");
      r.append(el("td", i.name), el("td", "× " + i.quantity), el("td", "৳" + i.unit_price_bdt * i.quantity));
      t.append(r);
    }
    card.append(t); $("list").append(card);
  }
}
$("load").addEventListener("click", load);
if($("token").value) load();
</script></body></html>
"""


@router.get("/admin", response_class=HTMLResponse, include_in_schema=False)
def admin_page() -> str:
    return PAGE
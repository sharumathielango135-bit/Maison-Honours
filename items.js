import { db } from "./firebase-config.js";
import { collection, doc, getDoc, setDoc, writeBatch, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const MAX_PHOTOS = 5; // per item, cover included

// Shrink the photo so it fits inside the database
const shrink = file => new Promise(res => {
  const img = new Image();
  img.onerror = () => res(null);
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = 600; c.height = Math.round(img.height * 600 / img.width);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    res(c.toDataURL("image/jpeg", 0.7));
  };
  img.src = URL.createObjectURL(file);
});

// Shrinks the chosen photos and checks they are small enough to save
async function readPhotos(files, already = []) {
  const pics = await Promise.all(files.map(shrink));
  if (pics.includes(null)) throw new Error("Couldn't read a photo. Try a JPG or PNG.");
  if ([...already, ...pics].join("").length > 1000000) throw new Error("These photos are too big together. Choose fewer.");
  return pics;
}

// Extra photos are saved apart from the item, so the shop page stays fast
const moreRef = id => doc(db, "products", id + "_more");

// Adds photos to an item that already exists. Returns how many it has now.
export async function addPhotos(id, files) {
  const old = (await getDoc(moreRef(id))).data()?.imgs || [];
  const total = 1 + old.length + files.length;
  if (total > MAX_PHOTOS) throw new Error(`An item can have ${MAX_PHOTOS} photos. This one already has ${1 + old.length}.`);
  const pics = await readPhotos(files, old);
  await setDoc(moreRef(id), { imgs: [...old, ...pics] });
  return total;
}

// Puts the "Add item" form inside `el` and makes it work. getName() says who is adding.
export function mountAddItem(el, getName) {
  el.innerHTML = `<h2>Add item</h2>
    <input id="name" placeholder="Name, e.g. Vintage Nike Oversized Hoodie" />
    <div class="row">
      <input id="cat" list="cats" placeholder="Category (type a new one anytime)" />
      <datalist id="cats"><option>Hoodie</option><option>Jacket</option><option>Oversized Shirt</option><option>Boxy Shirt</option></datalist>
      <select id="size"><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option></select>
      <select id="cond"><option>Excellent</option><option>Good</option><option>Fair</option></select>
      <input id="price" type="number" placeholder="Price in ₹" />
    </div>
    <input id="flaw" placeholder="Flaw (empty = No visible flaws)" />
    <input id="measure" placeholder="Pit-to-pit 24in · Length 28in · Shoulder 22in" />
    <input id="photo" type="file" accept="image/*" multiple />
    <p class="sub">Select up to ${MAX_PHOTOS} photos. The first one is the cover.</p>
    <button id="add">Add item</button>
    <p class="msg" id="addMsg"></p>`;

  const say = (text, ok) => { $("addMsg").style.color = ok ? "#5E7350" : ""; $("addMsg").textContent = text; };

  $("add").onclick = async () => {
    const files = [...$("photo").files];
    if (!$("name").value || !$("cat").value || !$("price").value || !files.length) return say("Name, category, price and photo are needed.");
    if (files.length > MAX_PHOTOS) return say(`Choose up to ${MAX_PHOTOS} photos.`);
    $("add").disabled = true;
    say("Adding…", true);
    try {
      const [img, ...more] = await readPhotos(files);
      const ref = doc(collection(db, "products"));
      const batch = writeBatch(db);
      batch.set(ref, {
        name: $("name").value, category: $("cat").value, size: $("size").value, condition: $("cond").value,
        price: Number($("price").value), flaw: $("flaw").value || "No visible flaws", measure: $("measure").value,
        img, sold: false, addedBy: getName(), createdAt: serverTimestamp()
      });
      if (more.length) batch.set(moreRef(ref.id), { imgs: more });
      await batch.commit();
      ["name", "price", "flaw", "measure", "photo"].forEach(i => $(i).value = "");
      say("Item added ✔", true);
    } catch (e) { say(e.message); }
    $("add").disabled = false;
  };
}
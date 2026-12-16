

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import { User, Book, DVD, Loan, Payment } from "./models.js";

dotenv.config();

const app = express();

const asyncRoute = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://velora-library-woad.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("Blocked CORS origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));

// VERCEL SERVERLESS DATABASE CONNECTION

let dbPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error("MONGO_URI or JWT_SECRET is missing.");
  }

  if (mongoose.connection.readyState === 2 && dbPromise) {
    return dbPromise;
  }

  dbPromise = mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
      await seedAdmin();
      console.log("MongoDB connected successfully.");
    })
    .catch(error => {
      dbPromise = null;
      throw error;
    });

  return dbPromise;
}

// Connect before handling API requests
  
app.use(asyncRoute(async (req, res, next) => {
  await connectDatabase();
  next();
}));

const tokenFor = user =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const safeUser = u => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  memberCode: u.memberCode
});

const isStaff = user => ["Admin", "Staff"].includes(user.role);

const auth = asyncRoute(async (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");

  if (!token) {
    return res.status(401).json({ message: "Please log in." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(payload.id).select("-password");

    if (!req.user) {
      return res.status(401).json({ message: "Account not found." });
    }

    next();
  } catch {
    return res.status(401).json({
      message: "Session expired. Please log in again."
    });
  }
});

const staffOnly = (req, res, next) =>
  isStaff(req.user)
    ? next()
    : res.status(403).json({ message: "Staff access required." });

const adminOnly = (req, res, next) =>
  req.user.role === "Admin"
    ? next()
    : res.status(403).json({ message: "Admin access required." });

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "Velora Library API" });
});

// ---------------- AUTH ----------------

// Member registration

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      message: "Name, valid email and password (6+ characters) are required."
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({
      message: "Email already registered."
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    phone,
    role: "Member",
    memberCode: `VLR-${Date.now().toString().slice(-6)}`
  });

  res.status(201).json({
    token: tokenFor(user),
    user: safeUser(user)
  });
}));

// Staff registration

app.post("/api/auth/register-staff", asyncRoute(async (req, res) => {
  const { name, email, password, staffCode } = req.body;

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      message: "Name, email and password (6+ characters) are required."
    });
  }

  const expectedCode = process.env.STAFF_REGISTRATION_CODE;

  if (!expectedCode) {
    return res.status(503).json({
      message: "Staff registration is not configured. Ask the library owner."
    });
  }

  if (!staffCode || staffCode !== expectedCode) {
    return res.status(403).json({
      message: "Invalid Staff registration code."
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({
      message: "This email is already registered."
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role: "Staff",
    memberCode: `STF-${Date.now().toString().slice(-6)}`
  });

  res.status(201).json({
    token: tokenFor(user),
    user: safeUser(user)
  });
}));

// Login

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const { email, password, portal } = req.body;

  const user = await User.findOne({
    email: email?.toLowerCase().trim()
  });

  if (!user || !await bcrypt.compare(password || "", user.password)) {
    return res.status(401).json({
      message: "Incorrect email or password."
    });
  }

  const staffAccount = isStaff(user);

  if (portal === "admin" && !staffAccount) {
    return res.status(403).json({
      message: "This is not an Admin/Staff account. Please use Member Login."
    });
  }

  if (portal === "member" && staffAccount) {
    return res.status(403).json({
      message: "Admin/Staff accounts must sign in from Admin / Staff Login."
    });
  }

  res.json({
    token: tokenFor(user),
    user: safeUser(user)
  });
}));

app.get("/api/auth/me", auth, (req, res) => {
  res.json({ user: safeUser(req.user) });
});

// ---------------- USERS ----------------

app.get("/api/users", auth, staffOnly, asyncRoute(async (req, res) => {
  const users = await User.find()
    .select("-password")
    .sort({ createdAt: -1 });

  res.json(users);
}));

// Only Admin can change roles.

app.patch("/api/users/:id/role", auth, adminOnly, asyncRoute(async (req, res) => {
  if (!["Staff", "Member"].includes(req.body.role)) {
    return res.status(400).json({
      message: "Only Staff or Member roles can be assigned."
    });
  }

  const u = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  ).select("-password");

  if (!u) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  res.json(safeUser(u));
}));

app.patch("/api/users/:id", auth, staffOnly, asyncRoute(async (req, res) => {
  const u = await User.findByIdAndUpdate(
    req.params.id,
    {
      name: req.body.name,
      phone: req.body.phone
    },
    { new: true, runValidators: true }
  ).select("-password");

  if (!u) {
    return res.status(404).json({
      message: "Member not found."
    });
  }

  res.json(safeUser(u));
}));

app.delete("/api/users/:id", auth, adminOnly, asyncRoute(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    return res.status(400).json({
      message: "You cannot delete your own account."
    });
  }

  const hasHistory = await Loan.exists({ member: req.params.id });

  if (hasHistory) {
    return res.status(400).json({
      message: "This member has borrowing history. Keep the account so past issue and return records remain accurate."
    });
  }

  await User.findByIdAndDelete(req.params.id);

  res.json({ message: "Member deleted." });
}));
// ---------------- BOOKS AND DVDs ----------------

const models = {
  books: Book,
  dvds: DVD
};

for (const [path, Model] of Object.entries(models)) {
  const itemType = path === "books" ? "Book" : "DVD";

  // GET ALL ITEMS

  app.get(`/api/${path}`, auth, asyncRoute(async (req, res) => {
    const query = isStaff(req.user)
      ? {}
      : { owner: req.user._id };

    const items = await Model.find(query)
      .sort({ createdAt: -1 });

    res.json(items);
  }));

  // ADD ITEM / UPDATE EXISTING COPIES

  app.post(`/api/${path}`, auth, asyncRoute(async (req, res) => {
    const requestedCopies = Number(req.body.totalCopies ?? 1);

    const totalCopies = Number.isFinite(requestedCopies)
      ? Math.max(1, Math.floor(requestedCopies))
      : 1;

    const data = {
      title: String(req.body.title || "").trim(),
      author: String(req.body.author || "").trim(),
      director: String(req.body.director || "").trim(),
      isbn: String(req.body.isbn || "").trim(),
      category: req.body.category,
      description: req.body.description,
      image: req.body.image,
      totalCopies,
      availableCopies: totalCopies,
      owner: isStaff(req.user) ? null : req.user._id
    };

    if (!data.title) {
      return res.status(400).json({
        message: "Item title is required."
      });
    }

    const ownerQuery = isStaff(req.user)
      ? { owner: null }
      : { owner: req.user._id };

    const escapeRegex = value =>
      value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const exactText = value => ({
      $regex: `^${escapeRegex(value)}$`,
      $options: "i"
    });

    let duplicateQuery;

    if (data.isbn) {
      duplicateQuery = {
        isbn: data.isbn
      };
    } else if (path === "books") {
      duplicateQuery = {
        title: exactText(data.title),
        author: exactText(data.author)
      };
    } else {
      // DVD duplicate checking by title
      // because external DVD search may not provide ISBN/director.

      duplicateQuery = {
        title: exactText(data.title)
      };
    }

    const existingItem = await Model.findOne({
      ...ownerQuery,
      ...duplicateQuery
    });

    // IF ITEM ALREADY EXISTS, INCREASE COPIES

    if (existingItem) {
      const currentTotal = Number(existingItem.totalCopies || 0);
      const currentAvailable = Number(existingItem.availableCopies || 0);

      existingItem.totalCopies = currentTotal + totalCopies;
      existingItem.availableCopies = currentAvailable + totalCopies;

      await existingItem.save();

      return res.status(200).json({
        message: `${itemType} copies increased successfully.`,
        updated: true,
        item: existingItem
      });
    }

    // IF ITEM DOES NOT EXIST, CREATE NEW ITEM

    const item = await Model.create(data);

    return res.status(201).json({
      message: `${itemType} added successfully.`,
      updated: false,
      item
    });
  }));

  // DELETE ITEM

  app.delete(`/api/${path}/:id`, auth, asyncRoute(async (req, res) => {
    const item = await Model.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      });
    }

    // Member can delete only their own items.

    if (
      !isStaff(req.user) &&
      String(item.owner) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You can only delete items from your own catalogue."
      });
    }

    // Prevent deletion if an active loan exists.

    const active = await Loan.countDocuments({
      item: req.params.id,
      itemType,
      status: "Issued"
    });

    if (active) {
      return res.status(400).json({
        message: "This item has an active loan and cannot be deleted."
      });
    }

    await Model.findByIdAndDelete(req.params.id);

    res.json({
      message: "Item deleted successfully."
    });
  }));
}
// ---------------- EXTERNAL BOOK SEARCH ----------------

app.get("/api/search/google-books", auth, asyncRoute(async (req, res) => {
  const q = String(req.query.q || "").trim();

  if (q.length < 2) return res.json([]);

  const popularSearch = /popular|bestselling/i.test(q);

  const searchTerms = popularSearch
    ? [
        "subject:fiction",
        "subject:romance",
        "subject:mystery",
        "subject:fantasy",
        "subject:science_fiction"
      ]
    : [q];

  const results = [];
  const seen = new Set();

  const addBook = book => {
    if (!book.title) return;

    const key = book.title.toLowerCase().trim();

    if (seen.has(key)) return;

    seen.add(key);
    results.push(book);
  };

  // Google Books

  for (const term of searchTerms) {
    if (results.length >= 12) break;

    try {
      const url =
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(term)}&maxResults=8&printType=books&orderBy=relevance`;

      const response = await fetch(url, {
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) continue;

      const data = await response.json();

      (data.items || []).forEach(x => {
        const info = x.volumeInfo || {};

        addBook({
          externalId: x.id,
          title: info.title || "",
          author: (info.authors || []).join(", "),
          isbn:
            info.industryIdentifiers?.find(i => i.type === "ISBN_13")?.identifier ||
            info.industryIdentifiers?.[0]?.identifier ||
            "",
          category: info.categories?.[0] || "Book",
          description: info.description || "",
          image: (info.imageLinks?.thumbnail || "")
            .replace(/^http:/, "https:")
        });
      });
    } catch (err) {
      console.warn(`Google Books failed for ${term}:`, err.message);
    }
  }

  // Open Library fallback

  if (results.length < 8) {
    for (const term of searchTerms) {
      if (results.length >= 12) break;

      try {
        const url =
          `https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&limit=8`;

        const response = await fetch(url, {
          signal: AbortSignal.timeout(12000)
        });

        if (!response.ok) continue;

        const data = await response.json();

        (data.docs || []).forEach(x => {
          addBook({
            externalId: x.key,
            title: x.title || "",
            author: (x.author_name || []).slice(0, 3).join(", "),
            isbn:
              (x.isbn || []).find(v => v.length === 13) ||
              x.isbn?.[0] ||
              "",
            category: (x.subject || [])[0] || "Book",
            description: "",
            image: x.cover_i
              ? `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg`
              : ""
          });
        });
      } catch (err) {
        console.warn(`Open Library failed for ${term}:`, err.message);
      }
    }
  }

  if (results.length) {
    return res.json(results.slice(0, 12));
  }

  if (popularSearch) {
    return res.json([]);
  }

  return res.status(502).json({
    message: "Book search services are unavailable right now. Please try again."
  });
}));


// ---------------- EXTERNAL DVD SEARCH ----------------

app.get("/api/search/dvds", auth, asyncRoute(async (req, res) => {
  const q = String(req.query.q || "").trim();

  if (q.length < 2) return res.json([]);

  if (/popular|movies and tv shows/i.test(q)) {
    const popularTitles = [
      "Breaking Bad",
      "Game of Thrones",
      "Friends",
      "Stranger Things",
      "Sherlock",
      "The Office",
      "Wednesday",
      "Money Heist",
      "Peaky Blinders",
      "The Walking Dead",
      "The Last of Us",
      "Dark"
    ];

    const popularResults = await Promise.all(
      popularTitles.map(async title => {
        try {
          const response = await fetch(
            `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(title)}`,
            { signal: AbortSignal.timeout(8000) }
          );

          if (!response.ok) return null;

          const data = await response.json();

          const show = data.find(
            x => x.show?.name?.toLowerCase() === title.toLowerCase()
          )?.show || data[0]?.show;

          if (!show) return null;

          return {
            externalId: String(show.id),
            title: show.name || title,
            director: "",
            category: (show.genres || [])[0] || "TV / Film",
            description: (show.summary || "")
              .replace(/<[^>]*>/g, "")
              .replace(/&amp;/g, "&")
              .replace(/&quot;/g, '"'),
            image: (show.image?.medium || "")
              .replace(/^http:/, "https:")
          };
        } catch (error) {
          console.warn(
            `Popular DVD search failed for ${title}:`,
            error.message
          );

          return null;
        }
      })
    );

    return res.json(popularResults.filter(Boolean));
  }

  let results = [];

  try {
    const response = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`,
      { signal: AbortSignal.timeout(9000) }
    );

    if (response.ok) {
      const data = await response.json();

      results = (data || []).slice(0, 12).map(x => ({
        externalId: String(x.show?.id || ""),
        title: x.show?.name || "",
        director: "",
        category: (x.show?.genres || [])[0] || "TV / Film",
        description: (x.show?.summary || "")
          .replace(/<[^>]*>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&quot;/g, '"'),
        image: (x.show?.image?.medium || "")
          .replace(/^http:/, "https:")
      })).filter(x => x.title);
    }
  } catch (err) {
    console.warn("TVMaze search:", err.message);
  }

  // Wikipedia fallback

  if (!results.length) {
    try {
      const fallback = await fetch(
        `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q + " film television")}&limit=10&namespace=0&format=json`,
        { signal: AbortSignal.timeout(9000) }
      );

      if (fallback.ok) {
        const data = await fallback.json();

        results = (data[1] || []).map((title, i) => ({
          externalId: `wiki-${i}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          title,
          director: "",
          category: "Film / TV — verify format",
          description: data[2]?.[i] || "Search result from Wikipedia",
          image: ""
        }));
      }
    } catch (err) {
      console.warn("DVD title fallback:", err.message);
    }
  }

  res.json(results);
}));
// ---------------- MEMBER PORTAL ----------------

app.get("/api/member/portal", auth, asyncRoute(async (req, res) => {
  if (req.user.role !== "Member") {
    return res.status(403).json({
      message: "This portal is for member accounts."
    });
  }

  const records = await Loan.find({
    member: req.user._id
  }).sort({ issueDate: -1 });

  const active = records.filter(x => x.status === "Issued");
  const overdue = active.filter(x => new Date(x.dueDate) < new Date());

  res.json({
    member: safeUser(req.user),
    summary: {
      borrowed: records.length,
      active: active.length,
      overdue: overdue.length,
      returned: records.filter(x => x.status === "Returned").length
    },
    records
  });
}));


// ---------------- LOANS ----------------

// GET ALL LOANS

app.get("/api/loans", auth, asyncRoute(async (req, res) => {
  const query = isStaff(req.user)
    ? {}
    : { member: req.user._id };

  const loans = await Loan.find(query)
    .populate("member", "name email memberCode")
    .sort({ createdAt: -1 });

  res.json(loans);
}));


// ISSUE / BORROW ITEM

app.post("/api/loans", auth, asyncRoute(async (req, res) => {
  const { itemId, itemType, dueDate } = req.body;

  const memberId = isStaff(req.user)
    ? req.body.memberId
    : req.user._id;

  if (!memberId || !itemId || !["Book", "DVD"].includes(itemType) || !dueDate) {
    return res.status(400).json({
      message: "Member, item and due date are required."
    });
  }

  const parsedDueDate = new Date(dueDate);

  if (
    Number.isNaN(parsedDueDate.getTime()) ||
    parsedDueDate.setHours(23, 59, 59, 999) <= Date.now()
  ) {
    return res.status(400).json({
      message: "Due date must be today or a future date."
    });
  }

  const member = await User.findById(memberId);

  if (!member || member.role !== "Member") {
    return res.status(400).json({
      message: "Select a valid member account."
    });
  }

  const Model = itemType === "Book" ? Book : DVD;
  const item = await Model.findById(itemId);

  if (!item || item.availableCopies < 1) {
    return res.status(400).json({
      message: "This item is not available."
    });
  }

  if (!isStaff(req.user) && String(item.owner) !== String(req.user._id)) {
    return res.status(403).json({
      message: "You can only borrow items from your own catalogue."
    });
  }

  if (
    isStaff(req.user) &&
    item.owner &&
    String(item.owner) !== String(member._id)
  ) {
    return res.status(403).json({
      message: "This item belongs to another member."
    });
  }

  item.availableCopies -= 1;
  await item.save();

  const loan = await Loan.create({
    member: member._id,
    item: item._id,
    itemType,
    itemTitle: item.title,
    dueDate: parsedDueDate
  });

  res.status(201).json(
    await loan.populate("member", "name email memberCode")
  );
}));


// RETURN ITEM

app.patch("/api/loans/:id/return", auth, asyncRoute(async (req, res) => {
  const loan = await Loan.findById(req.params.id);

  if (!loan || loan.status !== "Issued") {
    return res.status(404).json({
      message: "Active loan not found."
    });
  }

  // Member sirf apni borrowed book/DVD return kar sakta hai
  if (
    !isStaff(req.user) &&
    String(loan.member) !== String(req.user._id)
  ) {
    return res.status(403).json({
      message: "You can only return your own borrowed items."
    });
  }

  const Model = loan.itemType === "Book" ? Book : DVD;
  const item = await Model.findById(loan.item);

  if (item) {
    item.availableCopies = Math.min(
      item.totalCopies,
      item.availableCopies + 1
    );

    await item.save();
  }

  const days = Math.max(
    0,
    Math.ceil(
      (Date.now() - new Date(loan.dueDate).getTime()) / 86400000
    )
  );

  loan.status = "Returned";
  loan.returnDate = new Date();
  loan.fine = days * Number(process.env.FINE_PER_DAY || 50);

  await loan.save();

  res.json(loan);
}));

// ---------------- DASHBOARD ----------------

app.get("/api/dashboard", auth, asyncRoute(async (req, res) => {
  if (req.user.role === "Member") {
    const mine = await Loan.find({ member: req.user._id });
    const now = new Date();
    const open = mine.filter(l => l.status === "Issued");

    const [books, dvds, payments] = await Promise.all([
      Book.countDocuments({ owner: req.user._id }),
      DVD.countDocuments({ owner: req.user._id }),
      Payment.find({ member: req.user._id })
    ]);

    return res.json({
      scope: "member",
      books,
      dvds,
      borrowed: mine.length,
      active: open.length,
      overdue: open.filter(l => new Date(l.dueDate) < now).length,
      returned: mine.filter(l => l.status === "Returned").length,
      fines: mine.reduce((sum, loan) => sum + Number(loan.fine || 0), 0),
      pendingPayments: payments.filter(p => p.status === "Pending").length
    });
  }

  const [
    books,
    dvds,
    members,
    activeLoans,
    overdueLoans,
    pendingPayments
  ] = await Promise.all([
    Book.countDocuments(),
    DVD.countDocuments(),
    User.countDocuments({ role: "Member" }),
    Loan.countDocuments({ status: "Issued" }),
    Loan.countDocuments({
      status: "Issued",
      dueDate: { $lt: new Date() }
    }),
    Payment.countDocuments({ status: "Pending" })
  ]);

  res.json({
    scope: "staff",
    books,
    dvds,
    members,
    activeLoans,
    overdueLoans,
    pendingPayments
  });
}));


// ---------------- PAYMENTS ----------------

// GET PAYMENTS

app.get("/api/payments", auth, asyncRoute(async (req, res) => {
  const query = isStaff(req.user)
    ? {}
    : { member: req.user._id };

  const payments = await Payment.find(query)
    .populate("member", "name email")
    .populate("loan", "itemTitle fine status")
    .sort({ createdAt: -1 });

  res.json(payments);
}));


// MAKE PAYMENT

app.post("/api/payments", auth, asyncRoute(async (req, res) => {
  const { loanId, method, walletAccount, demoPin } = req.body;

  if (req.user.role !== "Member") {
    return res.status(403).json({
      message: "Only members can make demo payments."
    });
  }

  if (!loanId || !["JazzCash", "Easypaisa"].includes(method)) {
    return res.status(400).json({
      message: "Payment details are required."
    });
  }

  if (demoPin !== (process.env.DEMO_PAYMENT_PIN || "1234")) {
    return res.status(400).json({
      message: "Incorrect demo PIN. Please try again."
    });
  }

  const account = String(walletAccount || "").replace(/\D/g, "");

  if (account.length < 10 || account.length > 15) {
    return res.status(400).json({
      message: "Enter a valid wallet account number."
    });
  }

  const loan = await Loan.findOne({
    _id: loanId,
    member: req.user._id
  });

  if (!loan) {
    return res.status(404).json({
      message: "Loan record not found."
    });
  }

  if (loan.finePaid) {
    return res.status(400).json({
      message: "This fine has already been paid."
    });
  }

  const lateDays =
    loan.status === "Issued" && new Date(loan.dueDate) < new Date()
      ? Math.ceil(
          (Date.now() - new Date(loan.dueDate).getTime()) / 86400000
        )
      : 0;

  const dailyFine = Number(process.env.FINE_PER_DAY || 50);

  const payableFine = Math.max(
    Number(loan.fine || 0),
    lateDays * dailyFine
  );

  if (payableFine <= 0) {
    return res.status(400).json({
      message: "No payable fine found."
    });
  }

  const transactionRef =
    "VLR-" +
    Date.now() +
    "-" +
    randomBytes(3).toString("hex").toUpperCase();

  const payment = await Payment.create({
    loan: loan._id,
    member: req.user._id,
    amount: payableFine,
    method,
    walletAccount: account,
    transactionRef,
    status: "Verified"
  });

  loan.fine = 0;
  loan.finePaid = true;

  await loan.save();

  res.status(201).json({
    message: "Demo payment successful.",
    receipt: {
      amount: payableFine,
      method,
      walletAccount: account,
      transactionRef,
      status: "Successful",
      createdAt: payment.createdAt
    },
    payment
  });
}));


// VERIFY PAYMENT

app.patch("/api/payments/:id/verify", auth, staffOnly, asyncRoute(async (req, res) => {
  const status = req.body.status;

  if (!["Verified", "Rejected"].includes(status)) {
    return res.status(400).json({
      message: "Invalid verification status."
    });
  }

  const payment = await Payment.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!payment) {
    return res.status(404).json({
      message: "Payment not found."
    });
  }

  if (status === "Verified") {
    await Loan.findByIdAndUpdate(payment.loan, {
      fine: 0,
      finePaid: true
    });
  }

  res.json(payment);
}));


// ---------------- ERROR HANDLER ----------------

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: err.message || "Server error."
  });
});


// ---------------- ADMIN SEED ----------------

async function seedAdmin() {
  const {
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    ADMIN_NAME
  } = process.env;

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const email = ADMIN_EMAIL.toLowerCase().trim();

    const existing = await User.findOne({ email });

    if (!existing) {
      await User.create({
        name: ADMIN_NAME || "Library Admin",
        email,
        password: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role: "Admin",
        memberCode: "ADMIN-001"
      });

      console.log(`Admin account created for ${email}`);

    } else if (existing.role !== "Admin") {
      existing.role = "Admin";
      await existing.save();

      console.log(`${email} promoted to Admin`);
    }

  } else if (!(await User.exists({ role: "Admin" }))) {
    console.warn(
      "No Admin exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env"
    );
  }
}


// ---------------- SERVER START / VERCEL EXPORT ----------------

const isVercel = process.env.VERCEL === "1";

if (!isVercel) {
  const port = process.env.PORT || 5000;

  connectDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`Velora API running on http://localhost:${port}`);
      });
    })
    .catch(err => {
      console.error("MongoDB connection failed:", err.message);
      process.exit(1);
    });
}

export default app;
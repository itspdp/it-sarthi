// ================================================================
// WORLD 3: DATA VAULT — DBMS & LIBREOFFICE BASE (12 MARKS)
// Contains 4 Complete Interactive Quests + Safe Client-Side SQL Engine
// Audited & Hardened Build
// ================================================================

export const WORLD3_META = {
  id: "w3",
  icon: "🗄️",
  accent: "var(--w3-accent)",
  bg: "var(--w3-bg)",
  marks: "12 Marks",
  title: {
    en: "World 3: Data Vault (DBMS)",
    hi_en: "World 3: Data Vault (DBMS • Highest Weightage)"
  },
  unit: {
    en: "Unit 3 • LibreOffice Base, Keys, SQL, Forms & Reports",
    hi_en: "Unit 3 • LibreOffice Base, Keys, SQL, Forms & Reports"
  },
  nodes: [
    {
      id: "w3_keys",
      status: "playable",
      title: { en: "1. Primary Key & Foreign Key", hi_en: "1. Primary Key & Foreign Key" },
      sub: { en: "Insta Hook • Key Spotter • Own Words • 3 PYQs", hi_en: "Insta Example • Key Spotter • Own Words • 3 PYQs" }
    },
    {
      id: "w3_sql",
      status: "playable",
      title: { en: "2. Interactive SQL Sandbox", hi_en: "2. Interactive SQL Sandbox (Live Query Runner)" },
      sub: { en: "Run SELECT, WHERE, ORDER BY, UPDATE + 3 PYQs", hi_en: "Live Table Par Queries Chalao + 3 Board PYQs" }
    },
    {
      id: "w3_rel",
      status: "playable",
      title: { en: "3. Relationships, Data Types & Forms", hi_en: "3. Relationships, Data Types, Forms & Reports" },
      sub: { en: "6-Card Match Game • Own Words • 3 PYQs", hi_en: "Match Game • Own Words • 3 Board PYQs" }
    },
    {
      id: "w3_boss",
      status: "playable",
      title: { en: "4. World 3 PYQ Boss Battle", hi_en: "4. World 3 PYQ Boss Battle (12-Mark Challenge)" },
      sub: { en: "8 CBSE Board Questions • Unlock SQL Ninja Badge", hi_en: "8 Board PYQs • SQL Ninja Badge Jeeto" }
    }
  ]
};

// ================================================================
// SAFE CLIENT-SIDE SQL ENGINE (Safe Parser, Zero Dynamic Execution)
// Supports multi-line SQL: SELECT, *, columns, math (+/-/*), WHERE (=, !=, <>, >, <, >=, <=, AND, OR),
//                          ORDER BY col [ASC|DESC], UPDATE ... SET ... [WHERE ...], DELETE FROM ... [WHERE ...]
// ================================================================
const INITIAL_STUDENTS_TABLE = [
  { Roll_No: 101, Name: "Aarav", House: "GREEN", IT_Marks: 92, Attendance: 95 },
  { Roll_No: 102, Name: "Diya", House: "BLUE", IT_Marks: 88, Attendance: 91 },
  { Roll_No: 103, Name: "Kabir", House: "RED", IT_Marks: 74, Attendance: 82 },
  { Roll_No: 104, Name: "Meera", House: "GREEN", IT_Marks: 81, Attendance: 89 },
  { Roll_No: 105, Name: "Rohan", House: "YELLOW", IT_Marks: 96, Attendance: 98 },
  { Roll_No: 106, Name: "Zoya", House: "BLUE", IT_Marks: 68, Attendance: 79 }
];

const TABLE_COLUMNS = ["Roll_No", "Name", "House", "IT_Marks", "Attendance"];

export function cloneStudentsTable() {
  return INITIAL_STUDENTS_TABLE.map((row) => ({ ...row }));
}

function findColumnName(token) {
  const clean = token.trim();
  return TABLE_COLUMNS.find((c) => c.toLowerCase() === clean.toLowerCase()) || null;
}

function parseLiteral(raw) {
  const t = raw.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1);
  }
  const num = Number(t);
  if (!Number.isNaN(num) && t !== "") return num;
  return t;
}

function evalSimpleCondition(row, condStr) {
  const m = condStr.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
  if (!m) {
    throw new Error(`Invalid WHERE condition: "${condStr.trim()}". Example: House = 'GREEN' or IT_Marks > 85`);
  }
  const col = findColumnName(m[1]);
  if (!col) {
    throw new Error(`Unknown column "${m[1]}". Valid columns: ${TABLE_COLUMNS.join(", ")}`);
  }
  const op = m[2];
  const rhs = parseLiteral(m[3]);
  const lhs = row[col];

  const isStrCompare = typeof lhs === "string" || typeof rhs === "string";
  const a = isStrCompare ? String(lhs).toLowerCase() : Number(lhs);
  const b = isStrCompare ? String(rhs).toLowerCase() : Number(rhs);

  switch (op) {
    case "=": return a === b;
    case "!=":
    case "<>": return a !== b;
    case ">": return a > b;
    case "<": return a < b;
    case ">=": return a >= b;
    case "<=": return a <= b;
    default: return false;
  }
}

function matchesWhere(row, whereClause) {
  if (!whereClause || !whereClause.trim()) return true;
  const orGroups = whereClause.split(/\s+OR\s+/i);
  return orGroups.some((group) => {
    const andParts = group.split(/\s+AND\s+/i);
    return andParts.every((part) => evalSimpleCondition(row, part));
  });
}

function evalExpression(row, expr) {
  const trimmed = expr.trim();
  const directCol = findColumnName(trimmed);
  if (directCol) return { label: directCol, value: row[directCol] };

  const mathMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/);
  if (mathMatch) {
    const col = findColumnName(mathMatch[1]);
    if (!col) throw new Error(`Unknown column "${mathMatch[1]}".`);
    const base = Number(row[col]);
    const n = Number(mathMatch[3]);
    let val = base;
    if (mathMatch[2] === "+") val = base + n;
    if (mathMatch[2] === "-") val = base - n;
    if (mathMatch[2] === "*") val = base * n;
    if (mathMatch[2] === "/") val = n === 0 ? 0 : Math.round((base / n) * 100) / 100;
    return { label: `${col}${mathMatch[2]}${n}`, value: val };
  }

  throw new Error(`Unknown column or expression "${trimmed}". Valid columns: ${TABLE_COLUMNS.join(", ")}`);
}

export function runSQL(rawQuery, tableRows) {
  // Normalize newlines & tabs to single spaces so multi-line SQL works smoothly
  const sql = String(rawQuery || "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .replace(/;+\s*$/, "")
    .trim();

  if (!sql) {
    return { ok: false, error: "Type a SQL command first! Example: SELECT * FROM STUDENTS;" };
  }

  // 1. SELECT
  if (/^SELECT\b/i.test(sql)) {
    const m = sql.match(/^SELECT\s+(.+?)\s+FROM\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+(ASC|DESC))?)?$/i);
    if (!m) {
      return {
        ok: false,
        error: "Syntax hint: SELECT <columns or *> FROM STUDENTS [WHERE condition] [ORDER BY column ASC|DESC];"
      };
    }

    const selectPart = m[1].trim();
    const tableName = m[2].trim();
    const wherePart = m[3] ? m[3].trim() : "";
    const orderColRaw = m[4] ? m[4].trim() : "";
    const orderDir = m[5] ? m[5].trim().toUpperCase() : "ASC";

    if (tableName.toLowerCase() !== "students") {
      return { ok: false, error: `Table "${tableName}" not found. Use table name: STUDENTS` };
    }

    try {
      let filtered = tableRows.filter((row) => matchesWhere(row, wherePart));

      if (orderColRaw) {
        const orderCol = findColumnName(orderColRaw);
        if (!orderCol) {
          return { ok: false, error: `Unknown ORDER BY column "${orderColRaw}". Valid: ${TABLE_COLUMNS.join(", ")}` };
        }
        filtered = [...filtered].sort((a, b) => {
          const av = a[orderCol];
          const bv = b[orderCol];
          const cmp = typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
          return orderDir === "DESC" ? -cmp : cmp;
        });
      }

      let cols = [];
      let outRows = [];
      if (selectPart === "*") {
        cols = [...TABLE_COLUMNS];
        outRows = filtered.map((r) => ({ ...r }));
      } else {
        const parts = selectPart.split(",").map((p) => p.trim()).filter(Boolean);
        if (!parts.length) return { ok: false, error: "Specify at least one column or * after SELECT." };
        outRows = filtered.map((r) => {
          const obj = {};
          cols = [];
          parts.forEach((p) => {
            const ev = evalExpression(r, p);
            cols.push(ev.label);
            obj[ev.label] = ev.value;
          });
          return obj;
        });
        if (!outRows.length) {
          cols = parts.map((p) => evalExpression(tableRows[0] || INITIAL_STUDENTS_TABLE[0], p).label);
        }
      }

      return {
        ok: true,
        type: "SELECT",
        columns: cols,
        rows: outRows,
        meta: { wherePart, orderCol: orderColRaw ? findColumnName(orderColRaw) : null, orderDir, selectPart }
      };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  // 2. UPDATE
  if (/^UPDATE\b/i.test(sql)) {
    const m = sql.match(/^UPDATE\s+([A-Za-z_][A-Za-z0-9_]*)\s+SET\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+?)(?:\s+WHERE\s+(.+))?$/i);
    if (!m) {
      return {
        ok: false,
        error: "Syntax hint: UPDATE STUDENTS SET IT_Marks = IT_Marks + 5 WHERE Roll_No = 104;"
      };
    }
    const tableName = m[1].trim();
    const targetColRaw = m[2].trim();
    const valueExpr = m[3].trim();
    const wherePart = m[4] ? m[4].trim() : "";

    if (tableName.toLowerCase() !== "students") {
      return { ok: false, error: `Table "${tableName}" not found. Use table name: STUDENTS` };
    }
    const targetCol = findColumnName(targetColRaw);
    if (!targetCol) {
      return { ok: false, error: `Unknown column "${targetColRaw}". Valid: ${TABLE_COLUMNS.join(", ")}` };
    }

    try {
      let updatedCount = 0;
      const updatedRollNos = [];
      tableRows.forEach((row) => {
        if (matchesWhere(row, wherePart)) {
          let nextVal;
          const mathM = valueExpr.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/);
          if (mathM) {
            nextVal = evalExpression(row, valueExpr).value;
          } else {
            nextVal = parseLiteral(valueExpr);
          }
          row[targetCol] = nextVal;
          updatedCount++;
          updatedRollNos.push(row.Roll_No);
        }
      });

      return {
        ok: true,
        type: "UPDATE",
        columns: [...TABLE_COLUMNS],
        rows: tableRows.map((r) => ({ ...r })),
        updatedCount,
        updatedRollNos,
        meta: { targetCol, wherePart }
      };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  // 3. DELETE
  if (/^DELETE\b/i.test(sql)) {
    const m = sql.match(/^DELETE\s+FROM\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+WHERE\s+(.+))?$/i);
    if (!m) {
      return { ok: false, error: "Syntax hint: DELETE FROM STUDENTS WHERE Roll_No = 106;" };
    }
    if (m[1].trim().toLowerCase() !== "students") {
      return { ok: false, error: `Table "${m[1]}" not found. Use table name: STUDENTS` };
    }
    try {
      const wherePart = m[2] ? m[2].trim() : "";
      const before = tableRows.length;
      const kept = tableRows.filter((row) => !matchesWhere(row, wherePart));
      tableRows.length = 0;
      kept.forEach((r) => tableRows.push(r));
      return {
        ok: true,
        type: "DELETE",
        columns: [...TABLE_COLUMNS],
        rows: tableRows.map((r) => ({ ...r })),
        deletedCount: before - tableRows.length
      };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  return {
    ok: false,
    error: "Supported CBSE DML commands in Sandbox: SELECT, UPDATE, and DELETE. Example: SELECT * FROM STUDENTS;"
  };
}

// ================================================================
// QUEST DATA DEFINITIONS
// ================================================================

const NODE1_KEYS = {
  id: "w3_keys",
  worldLabel: { en: "World 3 • Quest 1 of 4 (Keys)", hi_en: "World 3 • Quest 1 of 4 (Keys)" },
  title: { en: "Primary Key vs. Foreign Key", hi_en: "Primary Key vs. Foreign Key" },
  hook: {
    en: "Think of Instagram: Your @username is your Primary Key—no two accounts can have the exact same @handle, and Instagram won't let you leave it blank. When your friend tags your @username in their Reel, that tag is a Foreign Key—it links their Reel table right back to your real profile!",
    hi_en: "Instagram example socho: Aapka @username aapki Primary Key hai—do logon ka same @handle nahi ho sakta, aur ise empty bhi nahi chhod sakte. Jab aapka friend apni Reel me aapka @username tag karta hai, toh woh tag Foreign Key ban jata hai—kyunki woh us Reel ko aapki real profile se link karta hai!"
  },
  boardBox: {
    en: "A Primary Key is a field (or set of fields) that uniquely identifies each record in a table. It cannot contain duplicate or NULL (empty) values. A Foreign Key is a field in one table that refers to the Primary Key of another table to establish a link/relationship between them.",
    hi_en: "Board Exam me aise likhna: A Primary Key is a field that uniquely identifies each record (row) in a table. It cannot have duplicate or NULL values. A Foreign Key is a field in one table that links to the Primary Key of another table to create a relationship."
  },
  recallTopic: "Primary Key vs. Foreign Key",
  recallPrompt: {
    en: "Card hidden! Explain Primary Key & Foreign Key in your own words (2–3 lines). Only ONE 5-second peek allowed.",
    hi_en: "Card chhup gaya! Ab Primary Key aur Foreign Key ko apne words me 2–3 lines me likho. Sirf EK 5-second ka Quick Peek milega."
  },
  keywords: [
    { label: "Unique", match: ["unique", "alag", "different", "ek hi"] },
    { label: "Record / Row", match: ["record", "row", "tuple", "student", "entry"] },
    { label: "No Duplicate / NULL", match: ["duplicate", "null", "empty", "blank", "khali", "repeat", "same"] },
    { label: "Link / Another Table", match: ["link", "relate", "relationship", "connect", "another table", "doosri table", "dusri table", "refer", "tag"] }
  ],
  questions: [
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which constraint is strictly TRUE for a Primary Key column in LibreOffice Base?",
        hi_en: "LibreOffice Base me Primary Key column ke liye kaun sa rule 100% TRUE hai?"
      },
      options: [
        { en: "It can have NULL values but no duplicates", hi_en: "NULL values ho sakti hain par duplicate nahi" },
        { en: "It must be unique and cannot contain NULL values", hi_en: "Har value unique honi chahiye aur NULL (khali) nahi ho sakti" },
        { en: "A table can have 3 separate Primary Keys", hi_en: "Ek table me 3 alag Primary Keys ho sakti hain" },
        { en: "It can only store text values", hi_en: "Isme sirf text store ho sakta hai" }
      ],
      ans: 1,
      explain: {
        en: "Spot on! A Primary Key enforces both Uniqueness (no duplicates) and NOT NULL (no empty cells), and a table can have only ONE Primary Key.",
        hi_en: "Bilkul sahi! Primary Key me do rules compulsory hain: Unique hona chahiye (no duplicate) aur khali (NULL) nahi ho sakta."
      }
    },
    {
      pyq: "CBSE SQP Pattern • 1 Mark",
      q: {
        en: "In a School DB, 'Roll_No' is the Primary Key in the STUDENTS table. When 'Roll_No' appears inside the FEES table to connect both tables, what is it called in the FEES table?",
        hi_en: "School DB me 'Roll_No' STUDENTS table ki Primary Key hai. Jab wahi 'Roll_No' FEES table me dono tables ko jodne ke liye use hota hai, toh FEES table me use kya bolenge?"
      },
      options: [
        { en: "Candidate Key", hi_en: "Candidate Key" },
        { en: "Alternate Key", hi_en: "Alternate Key" },
        { en: "Foreign Key", hi_en: "Foreign Key" },
        { en: "Composite Key", hi_en: "Composite Key" }
      ],
      ans: 2,
      explain: {
        en: "Correct! A field in a child table (FEES) that points to the Primary Key of a parent table (STUDENTS) is a Foreign Key.",
        hi_en: "Awesome! Jab ek table ki Primary Key doosri table me link banane ke liye aati hai, toh wahan woh Foreign Key kehlati hai—bilkul Insta tag jaisa!"
      }
    },
    {
      pyq: "CBSE Board Favorite • 1 Mark",
      q: {
        en: "When two or more columns are combined together to act as a single Primary Key, it is known as a:",
        hi_en: "Jab do ya zyada columns ko milakar ek single Primary Key banaya jata hai, toh use kya kehte hain?"
      },
      options: [
        { en: "Composite Primary Key", hi_en: "Composite Primary Key" },
        { en: "Foreign Key", hi_en: "Foreign Key" },
        { en: "Super Link Key", hi_en: "Super Link Key" },
        { en: "Duplicate Key", hi_en: "Duplicate Key" }
      ],
      ans: 0,
      explain: {
        en: "Yes! Combining multiple fields (like Class + Roll_No) to uniquely identify a row creates a Composite Primary Key.",
        hi_en: "Perfect! Jaise (Class + Roll_No) ko combine karke har student ko unique pehchanna = Composite Primary Key."
      }
    }
  ]
};

const NODE2_SQL = {
  id: "w3_sql",
  worldLabel: { en: "World 3 • Quest 2 of 4 (SQL Lab)", hi_en: "World 3 • Quest 2 of 4 (Live SQL Lab)" },
  title: { en: "Interactive SQL Sandbox (SELECT, WHERE, ORDER BY, UPDATE)", hi_en: "Interactive SQL Sandbox (Queries Chalakar Seekho)" },
  hook: {
    en: "Think of SQL like WhatsApp's search bar + filter on steroids! Instead of scrolling through 2,000 students manually, one crisp English-like command (SELECT ... WHERE ... ORDER BY ...) pulls the exact list in a millisecond.",
    hi_en: "SQL ko WhatsApp ke Search + Filter bar ka pro version samjho! 2,000 students ko manually scroll karne ke bajaye, bas ek crisp command (SELECT ... WHERE ... ORDER BY ...) likho aur exact list 1 second me saamne!"
  },
  boardBox: {
    en: "DDL (Data Definition Language) defines table structure: CREATE, ALTER, DROP. DML (Data Manipulation Language) works on table records: SELECT (retrieve), INSERT (add), UPDATE (modify), DELETE (remove). Use WHERE to filter rows and ORDER BY (ASC default / DESC) to sort. Shortcut to run SQL in LibreOffice Base: F5.",
    hi_en: "Board Exam Box: DDL commands table ka structure banate/badalte hain (CREATE, ALTER, DROP). DML commands table ke records par kaam karte hain (SELECT, INSERT, UPDATE, DELETE). WHERE condition lagata hai, ORDER BY sort karta hai (default ASC, ulta ke liye DESC). LibreOffice Base me SQL run karne ka shortcut: F5."
  },
  missions: [
    {
      id: "m1",
      title: { en: "Mission 1: Filter GREEN House", hi_en: "Mission 1: GREEN House ke Students Nikalo" },
      task: {
        en: "Display ALL columns of students whose House is 'GREEN'.",
        hi_en: "Un sabhi students ke saare columns (*) dikhao jinka House 'GREEN' hai."
      },
      hint: "SELECT * FROM STUDENTS WHERE House = 'GREEN';",
      check: (res) => res.ok && res.type === "SELECT" && res.columns.length === 5 && res.rows.length === 2 && res.rows.every((r) => r.House === "GREEN")
    },
    {
      id: "m2",
      title: { en: "Mission 2: Toppers (> 85 Marks)", hi_en: "Mission 2: 85 se Zyada Marks Wale Toppers" },
      task: {
        en: "Display ONLY Name and IT_Marks of students who scored more than 85.",
        hi_en: "Sirf Name aur IT_Marks dikhao un students ke jinke IT_Marks > 85 hain."
      },
      hint: "SELECT Name, IT_Marks FROM STUDENTS WHERE IT_Marks > 85;",
      check: (res) => {
        if (!res.ok || res.type !== "SELECT" || res.columns.length !== 2) return false;
        const colSet = new Set(res.columns);
        return colSet.has("Name") && colSet.has("IT_Marks") && res.rows.length >= 3 && res.rows.every((r) => Number(r.IT_Marks) > 85);
      }
    },
    {
      id: "m3",
      title: { en: "Mission 3: Rank Highest First", hi_en: "Mission 3: Highest Marks Sabse Upar (DESC)" },
      task: {
        en: "Display all students sorted in DESCENDING order of IT_Marks.",
        hi_en: "Saare students ko IT_Marks ke descending (bade se chhote) order me sort karo."
      },
      hint: "SELECT * FROM STUDENTS ORDER BY IT_Marks DESC;",
      check: (res) => res.ok && res.type === "SELECT" && res.rows.length >= 5 && res.meta && res.meta.orderCol === "IT_Marks" && res.meta.orderDir === "DESC"
    },
    {
      id: "m4",
      title: { en: "Mission 4: Bonus Marks via UPDATE", hi_en: "Mission 4: Roll_No 104 ko +5 Bonus Marks Do" },
      task: {
        en: "Increase Meera's (Roll_No = 104) IT_Marks by 5 using UPDATE.",
        hi_en: "UPDATE command se Roll_No = 104 (Meera) ke IT_Marks me +5 badhao."
      },
      hint: "UPDATE STUDENTS SET IT_Marks = IT_Marks + 5 WHERE Roll_No = 104;",
      check: (res) => res.ok && res.type === "UPDATE" && res.updatedCount === 1 && res.updatedRollNos.includes(104) && res.meta.targetCol === "IT_Marks"
    }
  ],
  questions: [
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which of the following is a DML (Data Manipulation Language) command?",
        hi_en: "Inme se kaun si command DML (Data Manipulation Language) category me aati hai?"
      },
      options: [
        { en: "CREATE TABLE", hi_en: "CREATE TABLE" },
        { en: "ALTER TABLE", hi_en: "ALTER TABLE" },
        { en: "UPDATE", hi_en: "UPDATE" },
        { en: "DROP TABLE", hi_en: "DROP TABLE" }
      ],
      ans: 2,
      explain: {
        en: "Right! CREATE, ALTER, and DROP are DDL (structure). SELECT, INSERT, UPDATE, and DELETE are DML (data).",
        hi_en: "Bilkul sahi! CREATE/ALTER/DROP = DDL (structure). SELECT/INSERT/UPDATE/DELETE = DML (data records)."
      }
    },
    {
      pyq: "CBSE Board Favorite • 1 Mark",
      q: {
        en: "By default, the ORDER BY clause sorts records in which order?",
        hi_en: "Agar ORDER BY ke saath ASC ya DESC na likhein, toh by default kis order me sorting hoti hai?"
      },
      options: [
        { en: "Descending (DESC)", hi_en: "Descending (bade se chhota)" },
        { en: "Ascending (ASC)", hi_en: "Ascending (chhote se bada — ASC)" },
        { en: "Random order", hi_en: "Random order" },
        { en: "Alphabetical reverse", hi_en: "Reverse order" }
      ],
      ans: 1,
      explain: {
        en: "Correct! ORDER BY defaults to Ascending (ASC). You must explicitly write DESC for descending order.",
        hi_en: "Spot on! ORDER BY by default Ascending (ASC) me sort karta hai. Ulta sort karne ke liye DESC likhna padta hai."
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which SQL command correctly increases the Salary by 1000 ONLY for employee ID 107?",
        hi_en: "Sirf Emp_ID 107 ki Salary 1000 badhane ke liye kaun si SQL query 100% sahi hai?"
      },
      options: [
        { en: "SELECT Salary + 1000 FROM EMP WHERE Emp_ID = 107;", hi_en: "SELECT Salary + 1000 FROM EMP WHERE Emp_ID = 107;" },
        { en: "UPDATE EMP SET Salary = Salary + 1000 WHERE Emp_ID = 107;", hi_en: "UPDATE EMP SET Salary = Salary + 1000 WHERE Emp_ID = 107;" },
        { en: "ALTER EMP SET Salary = 1000 WHERE Emp_ID = 107;", hi_en: "ALTER EMP SET Salary = 1000 WHERE Emp_ID = 107;" },
        { en: "INSERT INTO EMP Salary = Salary + 1000;", hi_en: "INSERT INTO EMP Salary = Salary + 1000;" }
      ],
      ans: 1,
      explain: {
        en: "Nailed it! UPDATE <table> SET <column> = <new_value> WHERE <condition> permanently modifies matching records.",
        hi_en: "Zabardast! Existing data ko permanently change karne ke liye hamesha UPDATE ... SET ... WHERE use hota hai."
      }
    }
  ]
};

const NODE3_REL = {
  id: "w3_rel",
  worldLabel: { en: "World 3 • Quest 3 of 4 (Relationships & Base)", hi_en: "World 3 • Quest 3 of 4 (Relationships & Base)" },
  title: { en: "Relationships, Data Types, Forms & Reports", hi_en: "Relationships, Data Types, Forms & Reports" },
  hook: {
    en: "Think of your daily apps: 1 Student ↔ 1 Aadhaar is One-to-One (1:1). 1 Class Teacher ↔ 50 Students is One-to-Many (1:M). Many Students ↔ Many YouTube Channels is Many-to-Many (M:M). And in LibreOffice Base: a Form is like a clean Google Form for entering data, while a Report is your neat, printable Board Marksheet!",
    hi_en: "Daily life examples: 1 Student ↔ 1 Aadhaar = One-to-One (1:1). 1 Teacher ↔ 50 Students = One-to-Many (1:M). Bahut saare Students ↔ Bahut saare YouTube Channels = Many-to-Many (M:M). Base me Form = easy data entry screen (jaise signup page), aur Report = formatted printable output (jaise marksheet)!"
  },
  boardBox: {
    en: "Referential Integrity ensures data consistency between linked tables—you cannot add a record to a child table without a matching Primary Key in the parent table, nor delete/change a parent record that has linked child records. Database Objects in Base: Tables (store data), Queries (retrieve filtered data), Forms (user-friendly data entry), Reports (formatted printable summary).",
    hi_en: "Board Exam Box: Referential Integrity linked tables me galat ya unmatched data aane se rokti hai (child table me koi bhi Foreign Key bina parent table ke Primary Key ke add nahi ho sakti). Base ke 4 Objects: Tables (data store), Queries (filter/search), Forms (easy data entry), Reports (formatted printable output)."
  },
  gameCards: [
    {
      category: { en: "Relationship Type", hi_en: "Relationship Pehchano" },
      prompt: { en: "1 Student ↔ 1 Unique Aadhaar Number", hi_en: "1 Student ↔ 1 Unique Aadhaar Number" },
      buckets: ["One-to-One (1:1)", "One-to-Many (1:M)", "Many-to-Many (M:M)"],
      ans: 0,
      why: { en: "Each student has only one Aadhaar, and each Aadhaar belongs to only one student (1:1).", hi_en: "Ek student ka sirf ek Aadhaar, aur ek Aadhaar sirf ek student ka = 1:1!" }
    },
    {
      category: { en: "Relationship Type", hi_en: "Relationship Pehchano" },
      prompt: { en: "1 School Bus ↔ 40 Students riding it", hi_en: "1 School Bus ↔ Usme baithne wale 40 Students" },
      buckets: ["One-to-One (1:1)", "One-to-Many (1:M)", "Many-to-Many (M:M)"],
      ans: 1,
      why: { en: "One bus carries many students, while each student is assigned to one bus (1:M).", hi_en: "Ek bus me bahut saare students, par har student ki ek bus = 1:M!" }
    },
    {
      category: { en: "Relationship Type", hi_en: "Relationship Pehchano" },
      prompt: { en: "Students ↔ School Clubs (a student can join multiple clubs, each club has many students)", hi_en: "Students ↔ School Clubs (1 student kai clubs join kar sakta hai, har club me kai students)" },
      buckets: ["One-to-One (1:1)", "One-to-Many (1:M)", "Many-to-Many (M:M)"],
      ans: 2,
      why: { en: "Multiple records on both sides connect to multiple records on the other side (M:M).", hi_en: "Dono side se multiple links ho rahe hain = Many-to-Many (M:M)!" }
    },
    {
      category: { en: "LibreOffice Base Data Type", hi_en: "Sahi Base Data Type Chuno" },
      prompt: { en: "Field: Mobile_Number (e.g. '9876543210' — never used in math!)", hi_en: "Field: Mobile_Number (jaise '9876543210' — is par kabhi calculation nahi hoti!)" },
      buckets: ["Text [VARCHAR]", "Integer [INT]", "Boolean [YES/NO]", "Date"],
      ans: 0,
      why: { en: "CBSE Board Trap! Phone numbers & Admission IDs are stored as Text [VARCHAR] because we never add/subtract them.", hi_en: "Board Exam Trick! Mobile number ya Admission No. par math nahi karte, isliye Text [VARCHAR] best hota hai!" }
    },
    {
      category: { en: "LibreOffice Base Data Type", hi_en: "Sahi Base Data Type Chuno" },
      prompt: { en: "Field: Fees_Paid (Stores only True/False or Yes/No)", hi_en: "Field: Fees_Paid (Sirf Yes/No ya True/False store karna hai)" },
      buckets: ["Text [VARCHAR]", "Integer [INT]", "Boolean [YES/NO]", "Date"],
      ans: 2,
      why: { en: "Boolean stores exactly two logical states: True/False or Yes/No.", hi_en: "Bilkul sahi! Sirf do values (Yes/No ya True/False) ke liye Boolean use hota hai." }
    },
    {
      category: { en: "Base Database Object", hi_en: "Base Object Pehchano" },
      prompt: { en: "You want a formatted, printable PDF summary of Class 10th A marks for the Principal.", hi_en: "Principal ko dene ke liye Class 10th A ke marks ka neat, printable summary chahiye." },
      buckets: ["Table", "Query", "Form", "Report"],
      ans: 3,
      why: { en: "Reports present retrieved database data in a neat, formatted, printable layout.", hi_en: "Perfect! Printable aur formatted summary output ke liye hamesha Report use hota hai." }
    }
  ],
  recallTopic: "Referential Integrity & Forms vs Reports",
  recallPrompt: {
    en: "Card hidden! Explain Referential Integrity AND the difference between a Form and a Report in 2–3 lines.",
    hi_en: "Card chhup gaya! Ab Referential Integrity aur Form vs Report ka difference apne words me 2–3 lines me likho."
  },
  keywords: [
    { label: "Consistent / Valid Link", match: ["consisten", "valid", "match", "integrity", "accurate", "galat", "sahi", "parent", "child", "primary"] },
    { label: "Form = Data Entry", match: ["form", "enter", "entry", "input", "screen", "bharna"] },
    { label: "Report = Printable Output", match: ["report", "print", "format", "output", "summary", "display"] }
  ],
  questions: [
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Who proposed the Relational Database Model in 1970?",
        hi_en: "1970 me Relational Database Model kisne propose kiya tha?"
      },
      options: [
        { en: "E. F. Codd", hi_en: "E. F. Codd" },
        { en: "Tim Berners-Lee", hi_en: "Tim Berners-Lee" },
        { en: "Guido van Rossum", hi_en: "Guido van Rossum" },
        { en: "Charles Babbage", hi_en: "Charles Babbage" }
      ],
      ans: 0,
      explain: {
        en: "Correct! E. F. Codd proposed the Relational Database Model in 1970—a classic 1-mark NCERT textbook question.",
        hi_en: "Bilkul sahi! E. F. Codd ne 1970 me Relational Database Model diya tha—NCERT ka favorite 1-mark question!"
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "What is the main purpose of enforcing Referential Integrity in LibreOffice Base?",
        hi_en: "LibreOffice Base me Referential Integrity lagane ka main fayda kya hota hai?"
      },
      options: [
        { en: "To change the font color of a Report", hi_en: "Report ka font color change karna" },
        { en: "To prevent unmatched/orphan records between linked tables", hi_en: "Linked tables ke beech unmatched/orphan records aane se rokna" },
        { en: "To compress image sizes in Writer", hi_en: "Writer me images compress karna" },
        { en: "To sort records in descending order", hi_en: "Records ko descending order me sort karna" }
      ],
      ans: 1,
      explain: {
        en: "Spot on! Referential Integrity guarantees every Foreign Key in a child table matches an existing Primary Key in the parent table.",
        hi_en: "Sahi pakda! Referential Integrity ensure karti hai ki child table me koi bhi aisa record na aaye jiska parent record exist hi nahi karta."
      }
    },
    {
      pyq: "CBSE SQP • 1 Mark",
      q: {
        en: "Which Base object provides a user-friendly interface with text boxes and labels for entering data into a table?",
        hi_en: "LibreOffice Base ka kaun sa object text boxes aur labels ke saath user-friendly data entry screen deta hai?"
      },
      options: [
        { en: "Report", hi_en: "Report" },
        { en: "Query", hi_en: "Query" },
        { en: "Form", hi_en: "Form" },
        { en: "Macro", hi_en: "Macro" }
      ],
      ans: 2,
      explain: {
        en: "Yes! A Form is used for easy data entry/viewing, whereas a Report is for formatted printable output.",
        hi_en: "Bilkul! Easy data entry ke liye Form, aur formatted printable summary ke liye Report."
      }
    }
  ]
};

const NODE4_BOSS = {
  id: "w3_boss",
  worldLabel: { en: "World 3 • PYQ BOSS BATTLE (12 Marks)", hi_en: "World 3 • PYQ BOSS BATTLE (12 Marks)" },
  bossName: { en: "DBMS Board Boss", hi_en: "DBMS Board Boss" },
  questions: [
    {
      pyq: "CBSE 2024 • 1 Mark",
      q: {
        en: "In a relational database table, a row is also called a ________ and a column is called an ________.",
        hi_en: "Relational database table me ek row ko ________ aur ek column ko ________ bhi kehte hain."
      },
      options: [
        { en: "Field, Record", hi_en: "Field, Record" },
        { en: "Record (Tuple), Field (Attribute)", hi_en: "Record (Tuple), Field (Attribute)" },
        { en: "Query, Form", hi_en: "Query, Form" },
        { en: "Schema, Key", hi_en: "Schema, Key" }
      ],
      ans: 1,
      explain: {
        en: "Row = Record / Tuple; Column = Field / Attribute. Memorize this pair—it appears almost every year!",
        hi_en: "Row = Record (Tuple) aur Column = Field (Attribute). Yeh pair har saal board me poochha jata hai!"
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which view in LibreOffice Base gives you FULL control to define field names, data types, and field properties manually?",
        hi_en: "LibreOffice Base me kaun sa option aapko field names, data types aur properties khud manually set karne ka full control deta hai?"
      },
      options: [
        { en: "Table Wizard", hi_en: "Table Wizard" },
        { en: "Create Table in Design View", hi_en: "Create Table in Design View" },
        { en: "Report Wizard", hi_en: "Report Wizard" },
        { en: "Print Preview", hi_en: "Print Preview" }
      ],
      ans: 1,
      explain: {
        en: "Design View lets you customize every field name, data type, length, and primary key yourself.",
        hi_en: "Design View me aap har field ka naam, data type aur properties apni marzi se control kar sakte ho."
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which data type in LibreOffice Base is best for storing a student's passport photo?",
        hi_en: "LibreOffice Base me student ki passport photo store karne ke liye kaun sa data type use hota hai?"
      },
      options: [
        { en: "Text [VARCHAR]", hi_en: "Text [VARCHAR]" },
        { en: "Image [LONGVARBINARY]", hi_en: "Image [LONGVARBINARY] (Binary)" },
        { en: "Decimal", hi_en: "Decimal" },
        { en: "Date/Time", hi_en: "Date/Time" }
      ],
      ans: 1,
      explain: {
        en: "Photos, audio, or files are stored as Binary types—specifically Image [LONGVARBINARY] in LibreOffice Base.",
        hi_en: "Photos aur files Binary category me aati hain—Base me Image [LONGVARBINARY] use hota hai."
      }
    },
    {
      pyq: "CBSE SQP • 1 Mark",
      q: {
        en: "What is the file extension of a database created in LibreOffice Base?",
        hi_en: "LibreOffice Base me banayi gayi database file ka extension kya hota hai?"
      },
      options: [
        { en: ".odt", hi_en: ".odt" },
        { en: ".ods", hi_en: ".ods" },
        { en: ".odb", hi_en: ".odb" },
        { en: ".odp", hi_en: ".odp" }
      ],
      ans: 2,
      explain: {
        en: "Easy memory trick: Writer = .odt (Text), Calc = .ods (Sheet), Base = .odb (Base)!",
        hi_en: "Easy trick: Writer = .odt, Calc = .ods, aur Base = .odb!"
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "What does data redundancy mean in a flat-file system?",
        hi_en: "Flat-file system me 'Data Redundancy' ka kya matlab hota hai?"
      },
      options: [
        { en: "Unnecessary duplication of the same data in multiple places", hi_en: "Ek hi data ka baar-baar alag jagah duplicate store hona" },
        { en: "Encrypting data with a password", hi_en: "Data ko password se lock karna" },
        { en: "Deleting empty rows automatically", hi_en: "Khali rows delete karna" },
        { en: "Backing up data to the cloud", hi_en: "Cloud backup lena" }
      ],
      ans: 0,
      explain: {
        en: "Redundancy = unnecessary repetition of data. An RDBMS minimizes redundancy by splitting data into related tables.",
        hi_en: "Redundancy = data ka faaltu duplication. RDBMS tables ko link karke redundancy kam kar deta hai."
      }
    },
    {
      pyq: "CBSE Case Study • 1 Mark",
      q: {
        en: "A table ITEM has columns (Item_ID, Name, Price, Qty). Which query displays Name and Price for items priced under 50?",
        hi_en: "ITEM table me (Item_ID, Name, Price, Qty) columns hain. 50 se kam price wale items ka Name aur Price dikhane ki sahi query kaun si hai?"
      },
      options: [
        { en: "SELECT Name, Price FROM ITEM WHERE Price < 50;", hi_en: "SELECT Name, Price FROM ITEM WHERE Price < 50;" },
        { en: "SELECT * FROM ITEM ORDER BY Price < 50;", hi_en: "SELECT * FROM ITEM ORDER BY Price < 50;" },
        { en: "SHOW Name, Price IN ITEM WHERE Price < 50;", hi_en: "SHOW Name, Price IN ITEM WHERE Price < 50;" },
        { en: "UPDATE ITEM SET Price < 50;", hi_en: "UPDATE ITEM SET Price < 50;" }
      ],
      ans: 0,
      explain: {
        en: "Clean SQL! SELECT Name, Price FROM ITEM WHERE Price < 50; selects exactly those two columns with the filter.",
        hi_en: "Perfect! SELECT Name, Price FROM ITEM WHERE Price < 50; bilkul exact board-level SQL syntax hai."
      }
    },
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "In a table with 2 Candidate Keys (Roll_No and Admission_No), if Roll_No is chosen as the Primary Key, then Admission_No becomes the:",
        hi_en: "Agar ek table me 2 Candidate Keys hain (Roll_No aur Admission_No), aur Roll_No Primary Key ban gaya, toh Admission_No ko kya bolenge?"
      },
      options: [
        { en: "Foreign Key", hi_en: "Foreign Key" },
        { en: "Alternate Key", hi_en: "Alternate Key" },
        { en: "Composite Key", hi_en: "Composite Key" },
        { en: "Duplicate Key", hi_en: "Duplicate Key" }
      ],
      ans: 1,
      explain: {
        en: "Candidate Keys that are NOT selected as the Primary Key are called Alternate Keys!",
        hi_en: "Formula yaad rakho: Alternate Key = Candidate Keys minus Primary Key!"
      }
    },
    {
      pyq: "CBSE Practical Viva • 1 Mark",
      q: {
        en: "Which keyboard shortcut runs an SQL command inside 'Create Query in SQL View' in LibreOffice Base?",
        hi_en: "LibreOffice Base ke SQL View me query execute (run) karne ka keyboard shortcut kya hai?"
      },
      options: [
        { en: "F2", hi_en: "F2" },
        { en: "F5", hi_en: "F5" },
        { en: "Ctrl + P", hi_en: "Ctrl + P" },
        { en: "Alt + F4", hi_en: "Alt + F4" }
      ],
      ans: 1,
      explain: {
        en: "F5 runs the SQL query in LibreOffice Base—super handy for both theory MCQs and practical viva!",
        hi_en: "F5! Practical viva aur 1-mark theory dono me aata hai."
      }
    }
  ]
};

// ================================================================
// UNIFIED WORLD 3 INTERACTIVE RUNNER (HARDENED AGAINST RE-RENDERS)
// ================================================================
const PEEK_DURATION_SEC = 5;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function renderDataTableHtml(columns, rows, highlightRolls = []) {
  if (!columns || !columns.length) return "";
  const headCells = columns.map((c) => {
    const pkBadge = c === "Roll_No" ? `<span class="pk-chip">PK</span>` : "";
    return `<th>${escapeHtml(c)}${pkBadge}</th>`;
  }).join("");

  const bodyRows = rows.length
    ? rows.map((r) => {
        const hl = highlightRolls.includes(r.Roll_No) ? "row-highlight" : "";
        return `<tr class="${hl}">${columns.map((c) => `<td>${escapeHtml(r[c] ?? "")}</td>`).join("")}</tr>`;
      }).join("")
    : `<tr><td colspan="${columns.length}" style="text-align:center; color:var(--md-text-muted)">0 matching records</td></tr>`;

  return `
    <div class="table-scroll">
      <table class="sql-table">
        <thead><tr>${headCells}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </div>
  `;
}

export function createWorld3Runner(nodeId, ctx) {
  const { fx, i18n, onComplete, setHeader } = ctx;

  let peekTimer = null;
  function clearPeekTimer() {
    if (peekTimer) {
      clearInterval(peekTimer);
      peekTimer = null;
    }
  }

  const state = {
    nodeId,
    step: 1,
    recallText: "",
    recallHits: 0,
    peekUsed: false,
    peekActive: false,
    peekLeft: 0,
    spotterSolved: false,
    sqlTable: cloneStudentsTable(),
    sqlMissionIdx: 0,
    sqlCompletedMissions: new Set(),
    sqlInput: "SELECT * FROM STUDENTS;",
    sqlLastResult: null,
    sqlShowHint: false,
    gameIdx: 0,
    gameScore: 0,
    gameAnswered: false,
    gameSelectedIdx: null,
    qIndex: 0,
    score: 0,
    combo: 0,
    answered: false,
    selectedOpt: null,
    submitting: false,
    bossHp: 100,
    earnedXp: 0
  };

  function getStepLabels() {
    if (nodeId === "w3_keys") return ["1. Concept", "2. Own Words", "3. PYQ Check"];
    if (nodeId === "w3_sql") return ["1. SQL Guide", "2. Live Sandbox", "3. PYQ Check"];
    if (nodeId === "w3_rel") return ["1. Concept", "2. Match Game", "3. Own Words", "4. PYQ Check"];
    return ["Boss Battle (8 PYQs)"];
  }

  // ---- Reusable Timed Anti-Cheat Recall Step (Safe Across Mid-Peek Language Switches!) ----
  function renderRecallStep(body, questObj, nextStepNum) {
    const peekBtnLabel = state.peekUsed
      ? (i18n.get() === "en" ? "👀 Peek Used (0 left)" : "👀 Peek Khatam (0 left)")
      : (i18n.get() === "en" ? `👀 Quick Peek (1 left • ${PEEK_DURATION_SEC}s)` : `👀 Quick Peek (1 baar • ${PEEK_DURATION_SEC}s)`);

    body.innerHTML = `
      <h3 style="margin-bottom:6px">✍️ ${i18n.get() === "en" ? "Write in Your Own Words" : "Apne Words me Explain Karo"}</h3>
      <p class="muted" style="margin-bottom:12px">${i18n.pick(questObj.recallPrompt)}</p>

      <div id="peek-panel" class="peek-panel-box ${state.peekActive ? "" : "hidden"}">
        <div class="peek-header">
          <span>👀 ${i18n.get() === "en" ? "Read fast! Closing in" : "Jaldi padho! Band hoga"} <b id="peek-secs">${state.peekLeft}</b>s</span>
          <button id="peek-hide-early" class="choice-chip" type="button" style="padding:4px 10px; font-size:0.78rem">
            ${i18n.get() === "en" ? "Got it, Hide" : "Samajh Gaya"}
          </button>
        </div>
        <div class="peek-timer-track">
          <div id="peek-timer-fill" class="peek-timer-fill" style="width:${(state.peekLeft / PEEK_DURATION_SEC) * 100}%"></div>
        </div>
        <p style="font-size:0.94rem">${i18n.pick(questObj.boardBox)}</p>
      </div>

      <div class="kw-pills" id="kw-pills">
        ${questObj.keywords.map((k, idx) => `<span class="kw-pill" data-kw="${idx}">○ ${k.label}</span>`).join("")}
      </div>

      <div id="textarea-wrap" class="textarea-wrap ${state.peekActive ? "locked" : ""}">
        <textarea id="recall-input" rows="4" ${state.peekActive ? "disabled" : ""} placeholder="${i18n.get() === "en"
          ? "Type your explanation here (paste is disabled so your brain locks it in)..."
          : "Yahan apne words me 2–3 lines likho (copy-paste off hai taaki yaad rahe)..."}">${escapeHtml(state.recallText)}</textarea>
        <div id="textarea-lock-overlay" class="textarea-lock-overlay ${state.peekActive ? "" : "hidden"}">
          🔒 ${i18n.get() === "en" ? "Writing paused while peeking — read first, then write!" : "Peek ke time typing paused hai — pehle padho, fir khud likho!"}
        </div>
      </div>

      <div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap;">
        <button id="peek-btn" class="pill-btn outline-btn" type="button" ${state.peekUsed ? "disabled" : ""}>${peekBtnLabel}</button>
        <button id="recall-submit-btn" class="pill-btn primary-btn" style="flex:1; justify-content:center" type="button" ${state.peekActive ? "disabled" : ""}>
          ${i18n.get() === "en" ? "Check Keywords & Continue" : "Keywords Check Karo & Aage Badho"} →
        </button>
      </div>
    `;

    const textarea = body.querySelector("#recall-input");
    textarea.addEventListener("paste", (e) => {
      e.preventDefault();
      fx.wrong();
      fx.toast(i18n.get() === "en" ? "No copy-paste! Type it in your own words." : "Copy-paste off hai! Khud ke words me likho.");
    });

    const scanKeywords = () => {
      const liveTextarea = body.querySelector("#recall-input");
      if (!liveTextarea) return;
      const val = liveTextarea.value.toLowerCase();
      let hits = 0;
      questObj.keywords.forEach((kw, idx) => {
        const matched = kw.match.some((m) => val.includes(m));
        const pill = body.querySelector(`[data-kw="${idx}"]`);
        if (!pill) return;
        if (matched) {
          hits++;
          if (!pill.classList.contains("hit")) fx.tap();
          pill.classList.add("hit");
          pill.textContent = `✓ ${kw.label}`;
        } else {
          pill.classList.remove("hit");
          pill.textContent = `○ ${kw.label}`;
        }
      });
      state.recallHits = hits;
      state.recallText = liveTextarea.value;
    };

    textarea.addEventListener("input", scanKeywords);
    scanKeywords();

    // Always query live DOM elements inside body so mid-peek re-renders never detach refs
    const endPeek = () => {
      clearPeekTimer();
      state.peekActive = false;
      state.peekLeft = 0;
      const panel = body.querySelector("#peek-panel");
      const wrap = body.querySelector("#textarea-wrap");
      const overlay = body.querySelector("#textarea-lock-overlay");
      const liveTextarea = body.querySelector("#recall-input");
      const submitBtn = body.querySelector("#recall-submit-btn");
      if (panel) panel.classList.add("hidden");
      if (wrap) wrap.classList.remove("locked");
      if (overlay) overlay.classList.add("hidden");
      if (liveTextarea) {
        liveTextarea.disabled = false;
        liveTextarea.focus();
      }
      if (submitBtn) submitBtn.disabled = false;
    };

    const startOrResumePeekTicker = () => {
      clearPeekTimer();
      peekTimer = setInterval(() => {
        state.peekLeft--;
        if (state.peekLeft <= 0) {
          fx.tap();
          endPeek();
          return;
        }
        fx.tick();
        const sEl = body.querySelector("#peek-secs");
        const fEl = body.querySelector("#peek-timer-fill");
        if (sEl) sEl.textContent = String(state.peekLeft);
        if (fEl) fEl.style.width = `${((state.peekLeft - 1) / PEEK_DURATION_SEC) * 100}%`;
      }, 1000);
    };

    // If language was toggled mid-peek, re-attach ticker to the fresh DOM seamlessly
    if (state.peekActive && state.peekLeft > 0) {
      startOrResumePeekTicker();
    }

    body.querySelector("#peek-hide-early").addEventListener("click", () => {
      fx.tap();
      endPeek();
    });

    body.querySelector("#peek-btn").addEventListener("click", () => {
      if (state.peekUsed) return;
      fx.tap();
      state.peekUsed = true;
      state.peekActive = true;
      state.peekLeft = PEEK_DURATION_SEC;

      const peekBtn = body.querySelector("#peek-btn");
      peekBtn.disabled = true;
      peekBtn.textContent = i18n.get() === "en" ? "👀 Peek Used (0 left)" : "👀 Peek Khatam (0 left)";

      body.querySelector("#peek-panel").classList.remove("hidden");
      body.querySelector("#textarea-wrap").classList.add("locked");
      body.querySelector("#textarea-lock-overlay").classList.remove("hidden");
      const liveTextarea = body.querySelector("#recall-input");
      if (liveTextarea) liveTextarea.disabled = true;
      body.querySelector("#recall-submit-btn").disabled = true;

      const secsEl = body.querySelector("#peek-secs");
      const fillEl = body.querySelector("#peek-timer-fill");
      secsEl.textContent = String(state.peekLeft);
      fillEl.style.width = "100%";

      requestAnimationFrame(() => {
        const f = body.querySelector("#peek-timer-fill");
        if (f) f.style.width = `${((PEEK_DURATION_SEC - 1) / PEEK_DURATION_SEC) * 100}%`;
      });

      startOrResumePeekTicker();
    });

    body.querySelector("#recall-submit-btn").addEventListener("click", () => {
      if (state.peekActive) return;
      const liveTextarea = body.querySelector("#recall-input");
      const val = liveTextarea ? liveTextarea.value.trim() : "";
      if (val.length < 18) {
        fx.wrong();
        fx.toast(i18n.get() === "en" ? "Write at least 1–2 proper sentences first!" : "Kam se kam 1–2 lines toh likho!");
        return;
      }
      clearPeekTimer();
      fx.correct(2);
      state.step = nextStepNum;
      render(body);
    });
  }

  // ---- Reusable PYQ Step (Safe Against Mid-Question Language Switch & Double-Tap) ----
  function renderQuizStep(body, questions, isBoss, finishCb) {
    const qObj = questions[state.qIndex];
    const isAnswered = state.answered;
    const chosenIdx = state.selectedOpt;

    const bossHudHtml = isBoss
      ? `
        <div class="boss-hud">
          <div class="boss-top-row">
            <div class="boss-title-wrap">
              <div id="boss-avatar" class="boss-avatar">${state.bossHp <= 25 ? "😵" : "👾"}</div>
              <div>
                <h3 style="color:#fff">${i18n.pick(NODE4_BOSS.bossName)}</h3>
                <span id="boss-hp-text" style="font-size:0.78rem; color:#C7D2FE">HP: ${state.bossHp}%</span>
              </div>
            </div>
            <span id="boss-combo-pill" class="mission-badge" style="background:rgba(255,255,255,0.18); color:#fff">🔥 Combo x${state.combo}</span>
          </div>
          <div class="boss-hp-track">
            <div class="boss-hp-fill" style="width:${state.bossHp}%"></div>
          </div>
          <div class="boss-stats-row">
            <span>Q ${state.qIndex + 1} / ${questions.length}</span>
            <span id="boss-score-text">Score: ${state.score} / ${questions.length}</span>
          </div>
        </div>
      `
      : "";

    const optionsHtml = qObj.options.map((opt, idx) => {
      let cls = "opt-btn";
      if (isAnswered) {
        if (idx === qObj.ans) cls += " correct";
        else if (idx === chosenIdx) cls += " wrong";
      }
      return `<button class="${cls}" data-opt="${idx}" type="button" ${isAnswered ? "disabled" : ""}>${String.fromCharCode(65 + idx)}. ${i18n.pick(opt)}</button>`;
    }).join("");

    body.innerHTML = `
      ${bossHudHtml}
      <div class="quiz-q-card">
        <span class="pyq-tag">${qObj.pyq} • Q${state.qIndex + 1}/${questions.length}</span>
        <h3>${i18n.pick(qObj.q)}</h3>
        <div class="options-stack" id="quiz-options">${optionsHtml}</div>
        <div id="quiz-explain" class="explain-box ${isAnswered ? "" : "hidden"}">${isAnswered ? escapeHtml(i18n.pick(qObj.explain)) : ""}</div>
      </div>
      <button id="quiz-next-btn" class="pill-btn primary-btn full-width ${isAnswered ? "" : "hidden"}" type="button" ${state.submitting ? "disabled" : ""}>
        ${state.qIndex < questions.length - 1
          ? (i18n.get() === "en" ? "Next Question →" : "Agla Sawaal →")
          : (i18n.get() === "en" ? "Finish & Claim XP 🏆" : "Finish Karo & XP Lo 🏆")}
      </button>
    `;

    const opts = body.querySelectorAll(".opt-btn");
    opts.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.answered) return;
        state.answered = true;
        const chosen = Number(btn.dataset.opt);
        state.selectedOpt = chosen;
        opts.forEach((b) => (b.disabled = true));

        if (chosen === qObj.ans) {
          state.score++;
          state.combo++;
          if (isBoss) {
            // Exact formula so 8/8 hits 0% HP with zero rounding drift
            state.bossHp = Math.max(0, Math.round(100 * (1 - state.score / questions.length)));
          }
          btn.classList.add("correct");
          fx.correct(state.combo);
        } else {
          state.combo = 0;
          btn.classList.add("wrong");
          opts[qObj.ans].classList.add("correct");
          fx.wrong();
        }

        if (isBoss) {
          const hpFill = body.querySelector(".boss-hp-fill");
          const hpText = body.querySelector("#boss-hp-text");
          const bossAv = body.querySelector("#boss-avatar");
          const comboPill = body.querySelector("#boss-combo-pill");
          const scoreText = body.querySelector("#boss-score-text");
          if (hpFill) hpFill.style.width = `${state.bossHp}%`;
          if (hpText) hpText.textContent = `HP: ${state.bossHp}%`;
          if (bossAv) bossAv.textContent = state.bossHp <= 25 ? "😵" : "👾";
          if (comboPill) comboPill.textContent = `🔥 Combo x${state.combo}`;
          if (scoreText) scoreText.textContent = `Score: ${state.score} / ${questions.length}`;
        }

        const exp = body.querySelector("#quiz-explain");
        exp.textContent = i18n.pick(qObj.explain);
        exp.classList.remove("hidden");
        body.querySelector("#quiz-next-btn").classList.remove("hidden");
      });
    });

    body.querySelector("#quiz-next-btn").addEventListener("click", async () => {
      if (state.submitting) return;
      fx.tap();
      if (state.qIndex < questions.length - 1) {
        state.answered = false;
        state.selectedOpt = null;
        state.qIndex++;
        render(body);
      } else {
        state.submitting = true;
        const nextBtn = body.querySelector("#quiz-next-btn");
        if (nextBtn) nextBtn.disabled = true;
        try {
          await finishCb();
        } finally {
          state.submitting = false;
        }
      }
    });
  }

  function renderVictory(body, summaryLine, extraNote) {
    body.innerHTML = `
      <div class="victory-box">
        <div class="victory-emoji">🏆</div>
        <h2>${i18n.get() === "en" ? "Quest Completed!" : "Shabaash! Quest Complete!"}</h2>
        <p class="muted" style="margin:8px 0 16px">${summaryLine}</p>
        <div class="board-box" style="text-align:left">
          <b>+${state.earnedXp} XP Earned!</b><br/>
          ${extraNote}
        </div>
        <button id="victory-done-btn" class="pill-btn primary-btn full-width" type="button">
          ${i18n.get() === "en" ? "Back to Journey Map" : "Journey Map par Wapas Jao"}
        </button>
      </div>
    `;
    body.querySelector("#victory-done-btn").addEventListener("click", () => {
      fx.tap();
      ctx.closeModal();
    });
  }

  function renderSqlSandbox(body) {
    const m = NODE2_SQL.missions[state.sqlMissionIdx];
    const doneCount = state.sqlCompletedMissions.size;

    const statusHtml = state.sqlLastResult
      ? state.sqlLastResult.ok
        ? `<div class="sql-status-box sql-status-ok">✓ ${escapeHtml(state.sqlLastResult.banner)}</div>`
        : `<div class="sql-status-box sql-status-err">⚠️ ${escapeHtml(state.sqlLastResult.error)}</div>`
      : `<div class="sql-status-box sql-status-info">💡 ${i18n.get() === "en"
          ? "Tap chips or type your SQL below, then press Run Query (F5)!"
          : "Neeche chips par tap karo ya SQL type karo, fir Run Query (F5) dabao!"}</div>`;

    const resultTableHtml = state.sqlLastResult && state.sqlLastResult.ok
      ? `
        <div style="margin-top:8px">
          <strong style="font-size:0.84rem; color:var(--md-primary); display:block; margin-bottom:6px">
            Query Output (${state.sqlLastResult.rows.length} rows)
          </strong>
          ${renderDataTableHtml(state.sqlLastResult.columns, state.sqlLastResult.rows, state.sqlLastResult.updatedRollNos || [])}
        </div>
      `
      : "";

    body.innerHTML = `
      <div class="lab-panel">
        <div class="lab-header-row">
          <span class="mission-badge">🎯 ${i18n.pick(m.title)}</span>
          <div class="mission-dots">
            ${NODE2_SQL.missions.map((ms, idx) => {
              const isDone = state.sqlCompletedMissions.has(ms.id);
              const isAct = idx === state.sqlMissionIdx;
              return `<button type="button" class="m-dot ${isDone ? "done" : ""} ${isAct ? "active" : ""}" data-m-idx="${idx}">${isDone ? "✓" : idx + 1}</button>`;
            }).join("")}
          </div>
        </div>
        <p style="font-weight:700; margin-bottom:10px">${i18n.pick(m.task)}</p>

        <details style="margin-bottom:10px">
          <summary style="cursor:pointer; font-size:0.84rem; font-weight:700; color:var(--md-primary)">
            📋 ${i18n.get() === "en" ? "View Live STUDENTS Table" : "Live STUDENTS Table Dekho"} (${state.sqlTable.length} rows)
          </summary>
          <div style="margin-top:8px">${renderDataTableHtml(TABLE_COLUMNS, state.sqlTable)}</div>
        </details>

        <div class="sql-editor-wrap">
          <div class="sql-editor-top">
            <span>SQL VIEW • Table: STUDENTS</span>
            <span>Shortcut: Ctrl + Enter</span>
          </div>
          <textarea id="sql-input" class="sql-textarea" rows="3" spellcheck="false" placeholder="SELECT * FROM STUDENTS;">${escapeHtml(state.sqlInput)}</textarea>
        </div>

        <div class="sql-chips-row">
          ${["SELECT *", "SELECT Name, IT_Marks", "FROM STUDENTS", "WHERE", "House = 'GREEN'", "IT_Marks > 85", "ORDER BY IT_Marks DESC", "UPDATE STUDENTS SET IT_Marks = IT_Marks + 5", "WHERE Roll_No = 104"].map((tok) => `
            <button type="button" class="sql-chip" data-tok="${escapeHtml(tok)}">${escapeHtml(tok)}</button>
          `).join("")}
        </div>

        <div class="sql-actions-row">
          <button id="sql-run-btn" class="pill-btn primary-btn" type="button">▶ Run Query (F5)</button>
          <button id="sql-hint-btn" class="pill-btn outline-btn" type="button">💡 Hint</button>
          <button id="sql-clear-btn" class="pill-btn outline-btn" type="button">Clear</button>
          <button id="sql-reset-tbl-btn" class="pill-btn outline-btn" type="button">↺ Reset Table</button>
        </div>

        <div id="sql-hint-box" class="board-box ${state.sqlShowHint ? "" : "hidden"}" style="padding:10px 14px; margin-bottom:10px">
          <b>Hint:</b> <code>${escapeHtml(m.hint)}</code>
        </div>

        ${statusHtml}
        ${resultTableHtml}
      </div>

      <button id="sql-to-quiz-btn" class="pill-btn primary-btn full-width" type="button">
        ${doneCount >= 2
          ? (i18n.get() === "en" ? `Continue to SQL PYQ Check (${doneCount}/4 Missions Done) →` : `SQL PYQ Check par Jao (${doneCount}/4 Missions Done) →`)
          : (i18n.get() === "en" ? `Complete at least 2 Missions (${doneCount}/2) to Unlock Quiz` : `Quiz ke liye kam se kam 2 Missions karo (${doneCount}/2)`)}
      </button>
    `;

    const sqlInputEl = body.querySelector("#sql-input");
    sqlInputEl.addEventListener("input", () => {
      state.sqlInput = sqlInputEl.value;
    });

    const executeCurrentSql = () => {
      state.sqlInput = sqlInputEl.value;
      const res = runSQL(state.sqlInput, state.sqlTable);
      if (!res.ok) {
        fx.wrong();
        state.sqlLastResult = res;
        render(body);
        return;
      }

      let solvedNow = false;
      if (m.check(res)) {
        solvedNow = !state.sqlCompletedMissions.has(m.id);
        state.sqlCompletedMissions.add(m.id);
        res.banner = i18n.get() === "en"
          ? `Mission ${state.sqlMissionIdx + 1} Cleared! Great SQL!`
          : `Mission ${state.sqlMissionIdx + 1} Clear! Zabardast SQL!`;
        fx.correct(state.sqlCompletedMissions.size);
      } else {
        res.banner = res.type === "SELECT"
          ? `Query ran cleanly (${res.rows.length} rows). Check if it matches Mission ${state.sqlMissionIdx + 1} criteria!`
          : `${res.type} executed cleanly!`;
        fx.tap();
      }

      state.sqlLastResult = res;

      if (solvedNow && state.sqlMissionIdx < NODE2_SQL.missions.length - 1) {
        fx.toast(`Mission ${state.sqlMissionIdx + 1} Completed! 🎯 Next mission ready.`);
        state.sqlMissionIdx++;
        state.sqlShowHint = false;
        state.sqlInput = "";
      }

      render(body);
    };

    sqlInputEl.addEventListener("keydown", (e) => {
      if ((e.ctrlKey && e.key === "Enter") || e.key === "F5") {
        e.preventDefault();
        executeCurrentSql();
      }
    });

    body.querySelector("#sql-run-btn").addEventListener("click", executeCurrentSql);

    body.querySelector("#sql-hint-btn").addEventListener("click", () => {
      fx.tap();
      state.sqlShowHint = !state.sqlShowHint;
      body.querySelector("#sql-hint-box").classList.toggle("hidden", !state.sqlShowHint);
    });

    body.querySelector("#sql-clear-btn").addEventListener("click", () => {
      fx.tap();
      state.sqlInput = "";
      sqlInputEl.value = "";
      sqlInputEl.focus();
    });

    body.querySelector("#sql-reset-tbl-btn").addEventListener("click", () => {
      fx.tap();
      state.sqlTable = cloneStudentsTable();
      state.sqlLastResult = null;
      fx.toast("STUDENTS table reset to original 6 records.");
      render(body);
    });

    body.querySelectorAll(".sql-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        fx.tap();
        const cur = sqlInputEl.value.trim();
        const tok = chip.dataset.tok;
        sqlInputEl.value = cur ? `${cur} ${tok}` : tok;
        state.sqlInput = sqlInputEl.value;
        sqlInputEl.focus();
      });
    });

    body.querySelectorAll(".m-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        fx.tap();
        state.sqlMissionIdx = Number(dot.dataset.mIdx);
        state.sqlShowHint = false;
        state.sqlLastResult = null;
        render(body);
      });
    });

    body.querySelector("#sql-to-quiz-btn").addEventListener("click", () => {
      if (state.sqlCompletedMissions.size < 2) {
        fx.wrong();
        fx.toast(i18n.get() === "en"
          ? "Solve at least 2 SQL Missions first (use Hint if stuck)!"
          : "Pehle kam se kam 2 SQL Missions solve karo (zaroorat ho toh Hint use karo)!");
        return;
      }
      fx.tap();
      state.step = 3;
      render(body);
    });
  }

  // ---- Node 3 Match Game (Safe Against Mid-Card Language Toggle!) ----
  function renderMatchGame(body) {
    const cards = NODE3_REL.gameCards;
    const card = cards[state.gameIdx];
    const isAnswered = state.gameAnswered;
    const chosenIdx = state.gameSelectedIdx;

    const bucketsHtml = card.buckets.map((b, idx) => {
      let cls = "bucket-btn";
      if (isAnswered) {
        if (idx === card.ans) cls += " correct";
        else if (idx === chosenIdx) cls += " wrong";
      }
      return `<button type="button" class="${cls}" data-b-idx="${idx}" ${isAnswered ? "disabled" : ""}>${escapeHtml(b)}</button>`;
    }).join("");

    body.innerHTML = `
      <div class="lab-header-row">
        <span class="mission-badge">🎮 Card ${state.gameIdx + 1} / ${cards.length}</span>
        <span id="game-score-pill" class="marks-pill">Score: ${state.gameScore} / ${cards.length}</span>
      </div>

      <div class="game-prompt-card">
        <span class="game-category-pill">${i18n.pick(card.category)}</span>
        <h3 class="game-card-title">${i18n.pick(card.prompt)}</h3>
        <p class="muted" style="font-size:0.86rem">
          ${i18n.get() === "en" ? "Tap the right bucket below:" : "Neeche sahi option par tap karo:"}
        </p>
      </div>

      <div class="game-buckets-grid">${bucketsHtml}</div>

      <div id="game-feedback" class="explain-box ${isAnswered ? "" : "hidden"}">${isAnswered ? escapeHtml(i18n.pick(card.why)) : ""}</div>

      <button id="game-next-btn" class="pill-btn primary-btn full-width ${isAnswered ? "" : "hidden"}" style="margin-top:12px" type="button">
        ${state.gameIdx < cards.length - 1
          ? (i18n.get() === "en" ? "Next Card →" : "Agla Card →")
          : (i18n.get() === "en" ? "Continue to Own Words Recall →" : "Own Words par Jao →")}
      </button>
    `;

    const btns = body.querySelectorAll(".bucket-btn");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.gameAnswered) return;
        state.gameAnswered = true;
        const chosen = Number(btn.dataset.bIdx);
        state.gameSelectedIdx = chosen;
        btns.forEach((b) => (b.disabled = true));

        if (chosen === card.ans) {
          state.gameScore++;
          btn.classList.add("correct");
          fx.correct(state.gameScore);
        } else {
          btn.classList.add("wrong");
          btns[card.ans].classList.add("correct");
          fx.wrong();
        }

        const sp = body.querySelector("#game-score-pill");
        if (sp) sp.textContent = `Score: ${state.gameScore} / ${cards.length}`;

        const fb = body.querySelector("#game-feedback");
        fb.textContent = i18n.pick(card.why);
        fb.classList.remove("hidden");
        body.querySelector("#game-next-btn").classList.remove("hidden");
      });
    });

    body.querySelector("#game-next-btn").addEventListener("click", () => {
      fx.tap();
      state.gameAnswered = false;
      state.gameSelectedIdx = null;
      if (state.gameIdx < cards.length - 1) {
        state.gameIdx++;
        render(body);
      } else {
        state.step = 3;
        render(body);
      }
    });
  }

  function render(body) {
    const labels = getStepLabels();

    if (nodeId === "w3_keys") {
      setHeader(i18n.pick(NODE1_KEYS.worldLabel), labels, state.step);

      if (state.step === 1) {
        body.innerHTML = `
          <h2 style="margin-bottom:14px">${i18n.pick(NODE1_KEYS.title)}</h2>
          <div class="hook-box">
            <div class="hook-label">⚡ ${i18n.get() === "en" ? "Relatable Real-Life Hook" : "Real-Life Fun Example"}</div>
            <p>${i18n.pick(NODE1_KEYS.hook)}</p>
          </div>
          <div class="board-box">
            <div class="board-label">📘 ${i18n.get() === "en" ? "CBSE Board Exam Box (Write This in Exam)" : "CBSE Board Exam Box (Exam me Yahi Likhna)"}</div>
            <p>${i18n.pick(NODE1_KEYS.boardBox)}</p>
          </div>

          <div class="lab-panel">
            <p style="font-weight:800; font-size:0.9rem; margin-bottom:8px">
              🔍 ${i18n.get() === "en" ? "Quick 1-Tap Check: Pick the BEST Primary Key for a Class 10 STUDENTS table:" : "Quick Check: Class 10 STUDENTS table ke liye BEST Primary Key par tap karo:"}
            </p>
            <div class="chip-row">
              <button type="button" class="key-col-btn ${state.spotterSolved ? "correct" : ""}" data-col="Admission_No">Admission_No</button>
              <button type="button" class="key-col-btn" data-col="Student_Name">Student_Name</button>
              <button type="button" class="key-col-btn" data-col="Section">Section</button>
              <button type="button" class="key-col-btn" data-col="City">City</button>
            </div>
            <p id="spotter-msg" class="muted" style="margin-top:8px; font-size:0.84rem">
              ${state.spotterSolved ? "✓ Correct! Admission_No is unique for every student and never empty." : ""}
            </p>
          </div>

          <button id="q-to-recall" class="pill-btn primary-btn full-width" type="button">
            <span class="material-symbols-rounded icon-sm">visibility_off</span>
            <span>${i18n.get() === "en" ? "Got it! Hide Card & Write in My Own Words" : "Samajh Aa Gaya! Card Chhupao & Khud Likho"}</span>
          </button>
        `;

        body.querySelectorAll(".key-col-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const msg = body.querySelector("#spotter-msg");
            if (btn.dataset.col === "Admission_No") {
              state.spotterSolved = true;
              btn.classList.add("correct");
              fx.correct(1);
              msg.textContent = i18n.get() === "en"
                ? "✓ Correct! Two students can share a Name, Section, or City—but never an Admission_No!"
                : "✓ Bilkul sahi! Do students ka Name, Section ya City same ho sakta hai, par Admission_No hamesha unique hota hai!";
            } else {
              btn.classList.add("wrong");
              fx.wrong();
              msg.textContent = i18n.get() === "en"
                ? `✗ Not ${btn.dataset.col} — multiple students can have the same ${btn.dataset.col}! Try again.`
                : `✗ ${btn.dataset.col} duplicate ho sakta hai! Koi aisa column chuno jo har student ka alag ho.`;
              setTimeout(() => btn.classList.remove("wrong"), 500);
            }
          });
        });

        body.querySelector("#q-to-recall").addEventListener("click", () => {
          fx.tap();
          state.step = 2;
          render(body);
        });
        return;
      }

      if (state.step === 2) {
        renderRecallStep(body, NODE1_KEYS, 3);
        return;
      }

      if (state.step === 3) {
        renderQuizStep(body, NODE1_KEYS.questions, false, async () => {
          const xp = await onComplete({
            unitId: "w3",
            nodeId: "w3_keys",
            score: state.score,
            maxScore: NODE1_KEYS.questions.length,
            baseXp: 60,
            badgesToUnlock: ["key_master", ...(state.recallHits >= 3 ? ["own_words_pro"] : [])],
            recall: {
              nodeId: "w3_keys",
              topic: NODE1_KEYS.recallTopic,
              text: state.recallText.trim(),
              hits: state.recallHits,
              total: NODE1_KEYS.keywords.length,
              usedPeek: state.peekUsed
            }
          });
          state.earnedXp = xp;
          state.step = 4;
          render(body);
        });
        return;
      }

      if (state.step === 4) {
        renderVictory(
          body,
          `PYQ Score: <b>${state.score}/${NODE1_KEYS.questions.length}</b> • Own Words Keywords: <b>${state.recallHits}/${NODE1_KEYS.keywords.length}</b>`,
          i18n.get() === "en"
            ? 'Your "Own Words" answer is saved to your Profile & Teacher Grading Queue.'
            : 'Aapka "Own Words" answer Profile aur Teacher Grading Queue me save ho gaya hai.'
        );
      }
      return;
    }

    if (nodeId === "w3_sql") {
      setHeader(i18n.pick(NODE2_SQL.worldLabel), labels, state.step);

      if (state.step === 1) {
        body.innerHTML = `
          <h2 style="margin-bottom:14px">${i18n.pick(NODE2_SQL.title)}</h2>
          <div class="hook-box">
            <div class="hook-label">⚡ ${i18n.get() === "en" ? "Relatable Real-Life Hook" : "Real-Life Fun Example"}</div>
            <p>${i18n.pick(NODE2_SQL.hook)}</p>
          </div>
          <div class="board-box">
            <div class="board-label">📘 ${i18n.get() === "en" ? "CBSE Board Exam Box (DDL vs DML + Clauses)" : "CBSE Board Exam Box (DDL vs DML + Clauses)"}</div>
            <p>${i18n.pick(NODE2_SQL.boardBox)}</p>
          </div>
          <div class="concept-grid-2">
            <div class="mini-concept-card">
              <h4>SELECT + WHERE</h4>
              <p><code>SELECT Name FROM STUDENTS WHERE IT_Marks &gt; 85;</code></p>
            </div>
            <div class="mini-concept-card">
              <h4>ORDER BY + UPDATE</h4>
              <p><code>UPDATE STUDENTS SET IT_Marks = 90 WHERE Roll_No = 104;</code></p>
            </div>
          </div>
          <button id="sql-launch-lab" class="pill-btn primary-btn full-width" type="button">
            <span class="material-symbols-rounded icon-sm">terminal</span>
            <span>${i18n.get() === "en" ? "Launch Interactive SQL Sandbox →" : "Live SQL Sandbox Shuru Karo →"}</span>
          </button>
        `;
        body.querySelector("#sql-launch-lab").addEventListener("click", () => {
          fx.tap();
          state.step = 2;
          render(body);
        });
        return;
      }

      if (state.step === 2) {
        renderSqlSandbox(body);
        return;
      }

      if (state.step === 3) {
        renderQuizStep(body, NODE2_SQL.questions, false, async () => {
          const missionsBonus = state.sqlCompletedMissions.size * 10;
          const xp = await onComplete({
            unitId: "w3",
            nodeId: "w3_sql",
            score: state.score,
            maxScore: NODE2_SQL.questions.length,
            baseXp: 70 + missionsBonus,
            badgesToUnlock: state.sqlCompletedMissions.size >= 4 ? ["sql_ninja"] : []
          });
          state.earnedXp = xp;
          state.step = 4;
          render(body);
        });
        return;
      }

      if (state.step === 4) {
        renderVictory(
          body,
          `SQL Missions: <b>${state.sqlCompletedMissions.size}/4</b> • PYQ Score: <b>${state.score}/${NODE2_SQL.questions.length}</b>`,
          i18n.get() === "en"
            ? "You executed live SELECT, WHERE, ORDER BY & UPDATE queries just like LibreOffice Base!"
            : "Aapne live SELECT, WHERE, ORDER BY aur UPDATE queries khud run karke seekh li!"
        );
      }
      return;
    }

    if (nodeId === "w3_rel") {
      setHeader(i18n.pick(NODE3_REL.worldLabel), labels, state.step);

      if (state.step === 1) {
        body.innerHTML = `
          <h2 style="margin-bottom:14px">${i18n.pick(NODE3_REL.title)}</h2>
          <div class="hook-box">
            <div class="hook-label">⚡ ${i18n.get() === "en" ? "Relatable Real-Life Hook" : "Real-Life Fun Example"}</div>
            <p>${i18n.pick(NODE3_REL.hook)}</p>
          </div>
          <div class="board-box">
            <div class="board-label">📘 ${i18n.get() === "en" ? "CBSE Board Exam Box (Referential Integrity & Base Objects)" : "CBSE Board Exam Box (Referential Integrity & Objects)"}</div>
            <p>${i18n.pick(NODE3_REL.boardBox)}</p>
          </div>
          <button id="rel-to-game" class="pill-btn primary-btn full-width" type="button">
            <span class="material-symbols-rounded icon-sm">sports_esports</span>
            <span>${i18n.get() === "en" ? "Play 6-Card Match & Sort Game →" : "6-Card Match & Sort Game Khelo →"}</span>
          </button>
        `;
        body.querySelector("#rel-to-game").addEventListener("click", () => {
          fx.tap();
          state.step = 2;
          render(body);
        });
        return;
      }

      if (state.step === 2) {
        renderMatchGame(body);
        return;
      }

      if (state.step === 3) {
        renderRecallStep(body, NODE3_REL, 4);
        return;
      }

      if (state.step === 4) {
        renderQuizStep(body, NODE3_REL.questions, false, async () => {
          const xp = await onComplete({
            unitId: "w3",
            nodeId: "w3_rel",
            score: state.score,
            maxScore: NODE3_REL.questions.length,
            baseXp: 65 + state.gameScore * 5,
            badgesToUnlock: state.recallHits >= 2 ? ["own_words_pro"] : [],
            recall: {
              nodeId: "w3_rel",
              topic: NODE3_REL.recallTopic,
              text: state.recallText.trim(),
              hits: state.recallHits,
              total: NODE3_REL.keywords.length,
              usedPeek: state.peekUsed
            }
          });
          state.earnedXp = xp;
          state.step = 5;
          render(body);
        });
        return;
      }

      if (state.step === 5) {
        renderVictory(
          body,
          `Match Game: <b>${state.gameScore}/6</b> • PYQs: <b>${state.score}/${NODE3_REL.questions.length}</b> • Keywords: <b>${state.recallHits}/${NODE3_REL.keywords.length}</b>`,
          i18n.get() === "en"
            ? 'Your Referential Integrity & Forms/Reports "Own Words" answer is saved for Teacher Grading!'
            : 'Aapka Referential Integrity aur Forms/Reports answer Teacher Grading ke liye save ho gaya hai!'
        );
      }
      return;
    }

    if (nodeId === "w3_boss") {
      setHeader(i18n.pick(NODE4_BOSS.worldLabel), labels, 1);

      if (state.step === 1) {
        renderQuizStep(body, NODE4_BOSS.questions, true, async () => {
          const passed = state.score >= 6;
          const xp = await onComplete({
            unitId: "w3",
            nodeId: "w3_boss",
            score: state.score,
            maxScore: NODE4_BOSS.questions.length,
            baseXp: passed ? 120 : 60,
            badgesToUnlock: passed ? ["sql_ninja"] : []
          });
          state.earnedXp = xp;
          state.step = 2;
          render(body);
        });
        return;
      }

      if (state.step === 2) {
        const passed = state.score >= 6;
        renderVictory(
          body,
          `Boss Battle Score: <b>${state.score}/${NODE4_BOSS.questions.length}</b> • Boss HP Left: <b>${state.bossHp}%</b>`,
          passed
            ? (i18n.get() === "en"
                ? "DBMS Board Boss Defeated! You unlocked the 🗄️ SQL Ninja badge — Unit 3 (12 Marks) locked in!"
                : "DBMS Board Boss KO! Aapne 🗄️ SQL Ninja badge unlock kar liya — Unit 3 ke 12 Marks pakke!")
            : (i18n.get() === "en"
                ? "Good fight! Score 6/8 or higher to defeat the Boss & unlock the SQL Ninja badge."
                : "Achhi koshish! Boss ko harane aur SQL Ninja badge jeetne ke liye 6/8 score karo — replay anytime!")
        );
      }
    }
  }

  return {
    render,
    cleanup: clearPeekTimer
  };
}

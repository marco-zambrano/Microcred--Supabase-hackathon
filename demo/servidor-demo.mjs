// Imitación local de Supabase, solo para ver la interfaz sin el proyecto real.
// Todos los datos son inventados y viven en memoria: al reiniciar se pierden los cambios.
//
//   1. node demo/servidor-demo.mjs
//   2. VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=demo npm run dev
//
// En /login entra con cualquier contraseña y uno de estos correos:
//   estudiante@demo.test   profesor@demo.test   admin@demo.test
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT ?? 54321);
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();
const date = (n) => day(n).slice(0, 10);

const person = (id, role, first_name, last_name, email, created) => ({
  id, role, first_name, last_name, email, avatar_url: null, created_at: day(created),
});
const profiles = [
  person("u-estudiante", "STUDENT", "Estudiante", "De Prueba", "estudiante@demo.test", -90),
  person("u-profesor", "PROFESSOR", "Docente", "De Prueba", "profesor@demo.test", -120),
  person("u-admin", "ADMIN", "Admin", "De Prueba", "admin@demo.test", -200),
  person("u-4", "STUDENT", "Estudiante", "Dos", "dos@demo.test", -60),
  person("u-5", "STUDENT", "Estudiante", "Tres", "tres@demo.test", -40),
];

const course = (id, title, description, skills, start, end, max_students, status = "ACTIVE") => ({
  id, title, description, skills, start_date: date(start), end_date: date(end),
  max_students, status, professor_id: "u-profesor", created_at: day(start - 20),
});
const courses = [
  course("c-1", "Fundamentos de bases de datos", "Modelado relacional, normalización y consultas SQL sobre casos de gestión académica.", ["SQL", "Modelado"], -60, -10, 30),
  course("c-2", "Taller de redacción científica", "Estructura de un artículo, manejo de citas y revisión entre pares.", ["Escritura", "Citas APA"], -30, 15, 25),
  course("c-3", "Introducción a la estadística", "Medidas descriptivas, probabilidad y lectura crítica de datos.", ["Estadística", "Excel"], 10, 50, 40),
  course("c-4", "Diseño de interfaces accesibles", "Contraste, navegación por teclado y pruebas con lectores de pantalla.", ["Accesibilidad", "UX"], 20, 60, 20),
  course("c-5", "Programación con TypeScript", "Tipos, módulos y buenas prácticas para aplicaciones web.", ["TypeScript", "Web"], 25, 80, 35),
];

const enrollments = [
  { id: "e-1", course_id: "c-1", student_id: "u-estudiante", status: "COMPLETED", created_at: day(-62) },
  { id: "e-2", course_id: "c-2", student_id: "u-estudiante", status: "APPROVED", created_at: day(-28) },
  { id: "e-3", course_id: "c-3", student_id: "u-4", status: "PENDING", created_at: day(-2) },
  { id: "e-4", course_id: "c-4", student_id: "u-5", status: "PENDING", created_at: day(-1) },
  { id: "e-5", course_id: "c-2", student_id: "u-4", status: "APPROVED", created_at: day(-20) },
];

const certificate = (id, readable_code, student_id, course_id, issued) => ({
  id, readable_code, student_id, course_id, digital_signature: "demo", revoked: false,
  issued_date: day(issued), created_at: day(issued), pdf_url: null,
});
const certificates = [
  certificate("demo-valido", "DEMO-2026-0001", "u-estudiante", "c-1", -9),
  certificate("demo-dos", "DEMO-2026-0002", "u-estudiante", "c-2", -3),
  certificate("demo-tres", "DEMO-2026-0003", "u-4", "c-1", -8),
];

const tables = { profiles, courses, enrollments, certificates };
const byId = (rows, id) => rows.find((row) => row.id === id) ?? null;

// Relaciones con los nombres que piden los distintos select de la app.
const expand = (table, row, select) => {
  const out = { ...row };
  if (table === "courses") {
    out.professor = byId(profiles, row.professor_id);
    if (/professor_id \(|professor_id\(/.test(select)) out.professor_id = out.professor;
  }
  if (table === "enrollments" || table === "certificates") {
    const related = expand("courses", byId(courses, row.course_id), "");
    const student = byId(profiles, row.student_id);
    Object.assign(out, { courses: related, course: related, student, profiles: student });
    if (/student_id\(/.test(select) && !/:student_id\(/.test(select)) out.student_id = student;
    if (/course_id\(/.test(select)) out.course_id = related;
  }
  return out;
};

const user = (profile) => ({
  id: profile.id, email: profile.email, aud: "authenticated", role: "authenticated",
  app_metadata: {}, user_metadata: {}, created_at: profile.created_at,
});
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const session = (profile) => {
  const expires_at = Math.floor(Date.now() / 1000) + 86400;
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: profile.id, exp: expires_at })}.demo`;
  return {
    access_token: token, refresh_token: profile.id, token_type: "bearer",
    expires_in: 86400, expires_at, user: user(profile),
  };
};
const fromToken = (req) => {
  try {
    const payload = req.headers.authorization.split(" ")[1].split(".")[1];
    return byId(profiles, JSON.parse(Buffer.from(payload, "base64url")).sub);
  } catch {
    return null;
  }
};

const matches = (row, params) =>
  [...params].every(([key, value]) => {
    if (["select", "order", "limit", "offset", "columns"].includes(key)) return true;
    const field = key.split(".").pop();
    const source = key.startsWith("course.") ? byId(courses, row.course_id) : row;
    if (value.startsWith("eq.")) return String(source?.[field]) === value.slice(3);
    if (value.startsWith("in.(")) return value.slice(4, -1).split(",").includes(String(source?.[field]));
    if (value.startsWith("not.in.(")) return !value.slice(8, -1).split(",").includes(String(source?.[field]));
    return true;
  });

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const send = (status, body, headers = {}) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*, authorization",
      "Access-Control-Allow-Methods": "*",
      "Access-Control-Expose-Headers": "*",
      ...headers,
    });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return send(200);

  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : null;
  const path = url.pathname;

  if (path === "/auth/v1/token") {
    const profile = body.email
      ? profiles.find((row) => row.email === body.email)
      : byId(profiles, body.refresh_token);
    return profile
      ? send(200, session(profile))
      : send(400, { code: "invalid_credentials", message: "Invalid login credentials" });
  }
  if (path === "/auth/v1/user") {
    const profile = fromToken(req);
    return profile ? send(200, user(profile)) : send(401, { message: "Sin sesión" });
  }
  if (path === "/auth/v1/signup") return send(200, user(person(randomUUID(), "STUDENT", "", "", body.email, 0)));
  if (path === "/auth/v1/logout") return send(204);

  if (path === "/functions/v1/Verify-Certificate") {
    const found = byId(certificates, url.searchParams.get("id"));
    if (!found) return send(200, { valid: false, message: "No existe un certificado con ese código" });
    const student = byId(profiles, found.student_id);
    return send(200, {
      valid: true,
      message: "La firma digital coincide con el contenido del certificado.",
      certificate: {
        ...found,
        student_name: `${student.first_name} ${student.last_name}`,
        course_name: byId(courses, found.course_id).title,
      },
    });
  }
  if (path === "/functions/v1/Certificate-Issuance") {
    const number = String(certificates.length + 1).padStart(4, "0");
    const created = certificate(randomUUID(), `DEMO-2026-${number}`, body.student_id, body.course_id, 0);
    certificates.push(created);
    return send(200, created);
  }

  const table = path.replace("/rest/v1/", "");
  const rows = tables[table];
  if (!rows) return send(404, { message: "Tabla no disponible en la demo" });

  if (req.method === "POST") {
    for (const row of [body].flat()) rows.unshift({ id: randomUUID(), created_at: day(0), ...row });
    return send(201);
  }
  const selected = rows.filter((row) => matches(row, url.searchParams));
  if (req.method === "PATCH") {
    selected.forEach((row) => Object.assign(row, body));
    return req.headers.prefer?.includes("return=representation") ? send(200, selected) : send(204);
  }
  const range = { "Content-Range": `0-${selected.length}/${selected.length}` };
  if (req.method === "HEAD") return send(200, undefined, range);

  const result = selected.map((row) => expand(table, row, url.searchParams.get("select") ?? ""));
  if (req.headers.accept?.includes("pgrst.object")) {
    return result.length === 1
      ? send(200, result[0])
      : send(406, { code: "PGRST116", message: "No se encontró el registro" });
  }
  return send(200, result, range);
}).listen(PORT, () => console.log(`Supabase de demostración en http://localhost:${PORT}`));

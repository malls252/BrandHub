/**
 * AUTH STORAGE, SESSION, RATE LIMITING & NEON DATABASE SYNC - COMPUTING ID
 * Mengelola sesi login, database user (Neon PostgreSQL + LocalStorage), dan proteksi brute-force
 */

import { sql } from "../lib/neonClient";

const USERS_KEY = "computing_id_registered_users_v1";
const SESSION_KEY = "computing_id_active_session_v1";

// Asset Foto Avatar Standar Netral Bawaan
export const DEFAULT_AVATAR = "/default-avatar.png";

// Ambil seluruh user yang terdaftar (Lokal & Synced)
export const getAllUsers = () => {
  try {
    const customUsers = localStorage.getItem(USERS_KEY);
    const parsedCustom = customUsers ? JSON.parse(customUsers) : [];
    const userMap = new Map();

    // Akun lokal / synced (semua role diseragamkan menjadi 'user')
    parsedCustom.forEach((u) => {
      const emailKey = (u.email || "").trim().toLowerCase();
      if (emailKey) {
        const existing = userMap.get(emailKey) || {};
        userMap.set(emailKey, {
          ...existing,
          ...u,
          role: "user",
          badge: "User",
          avatar: !u.avatar || (typeof u.avatar === "string" && u.avatar.includes("dicebear"))
            ? (existing.avatar || DEFAULT_AVATAR)
            : u.avatar,
        });
      }
    });

    return Array.from(userMap.values());
  } catch (err) {
    console.error("Gagal membaca database user:", err);
    return [];
  }
};

// Sinkronisasi User dari Neon PostgreSQL ke LocalStorage (Merge Safe)
export const syncUsersFromNeon = async () => {
  if (!sql) return getAllUsers();
  try {
    const dbUsers = await sql`SELECT * FROM public.users ORDER BY created_at DESC;`;
    if (dbUsers && Array.isArray(dbUsers)) {
      const localRaw = localStorage.getItem(USERS_KEY);
      const localUsers = localRaw ? JSON.parse(localRaw) : [];
      const userMap = new Map();

      // Masukkan local cache terlebih dahulu
      localUsers.forEach((u) => {
        const emailKey = (u.email || "").trim().toLowerCase();
        if (emailKey) {
          userMap.set(emailKey, { ...u });
        }
      });

      // Gabungkan dengan data dari Neon DB
      dbUsers.forEach((u) => {
        const emailKey = (u.email || "").trim().toLowerCase();
        if (emailKey) {
          const existing = userMap.get(emailKey) || {};
          const dbAvatar = u.avatar && !u.avatar.includes("dicebear") ? u.avatar : null;
          const localAvatar = existing.avatar && !existing.avatar.includes("dicebear") ? existing.avatar : null;
          const finalAvatar = dbAvatar || localAvatar || DEFAULT_AVATAR;

          userMap.set(emailKey, {
            id: u.id || existing.id,
            name: u.name || existing.name,
            email: u.email,
            role: "user",
            title: u.title && u.title !== "Reviewer / Admin" ? u.title : (existing.title || "Social Media Specialist"),
            division: u.division || existing.division || "Social Media Division",
            badge: "User",
            avatar: finalAvatar,
            authProvider: u.auth_provider || existing.authProvider || "google",
            createdAt: u.created_at || existing.createdAt,
          });
        }
      });

      const mergedList = Array.from(userMap.values());
      localStorage.setItem(USERS_KEY, JSON.stringify(mergedList));
      return getAllUsers();
    }
  } catch (err) {
    console.warn("Sinkronisasi Neon User gagal (menggunakan cache lokal):", err);
  }
  return getAllUsers();
};

// Ambil user yang sedang aktif login
export const getCurrentUser = () => {
  try {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      const parsed = JSON.parse(session);
      if (!parsed.avatar || (typeof parsed.avatar === "string" && parsed.avatar.includes("dicebear"))) {
        parsed.avatar = DEFAULT_AVATAR;
      }
      parsed.role = "user";
      parsed.badge = "User";
      if (parsed.title === "Reviewer / Admin") {
        parsed.title = "Social Media Specialist";
      }
      return parsed;
    }
  } catch (err) {
    console.error("Gagal membaca session:", err);
  }
  return null;
};

// ==========================================
// AUTENTIKASI GOOGLE OAUTH 2.0 VIA GIS TOKEN
// ==========================================
export const loginWithGoogleUser = async ({ email, name, picture, sub }) => {
  const users = getAllUsers();
  const normalizedEmail = (email || "").trim().toLowerCase();

  const found = users.find((u) => u.email.trim().toLowerCase() === normalizedEmail);

  // Semua user memiliki role seragam 'user' tanpa admin
  const role = "user";
  const title = found?.title && found.title !== "Reviewer / Admin" ? found.title : "Social Media Specialist";
  const division = found?.division || "Social Media Division";
  const badge = "User";
  
  // Pertahankan foto kustom jika user sudah pernah mengunggah/mengubah foto
  const hasCustomAvatar = found?.avatar && !found.avatar.includes("dicebear") && found.avatar !== DEFAULT_AVATAR;
  const avatarUrl = hasCustomAvatar ? found.avatar : (picture || DEFAULT_AVATAR);

  const userObj = {
    id: found ? found.id : `google-${sub || Date.now()}`,
    name: name || (found ? found.name : "Google User"),
    email: normalizedEmail,
    role: role,
    title: title,
    division: division,
    badge: badge,
    avatar: avatarUrl,
    authProvider: "google",
    createdAt: new Date().toISOString(),
  };

  // 1. Simpan Lokal
  if (!found) {
    try {
      const customUsers = localStorage.getItem(USERS_KEY);
      const parsedCustom = customUsers ? JSON.parse(customUsers) : [];
      parsedCustom.push(userObj);
      localStorage.setItem(USERS_KEY, JSON.stringify(parsedCustom));
    } catch (err) {
      console.error("Gagal menyimpan pendaftaran Google lokal:", err);
    }
  }

  // 2. Simpan ke Neon PostgreSQL (Upsert Safe)
  if (sql) {
    try {
      await sql`
        INSERT INTO public.users (
          id, name, email, password, role, title, division, badge, avatar, auth_provider, created_at, updated_at
        ) VALUES (
          ${userObj.id}, ${userObj.name}, ${userObj.email}, '',
          ${userObj.role}, ${userObj.title}, ${userObj.division}, ${userObj.badge},
          ${userObj.avatar}, 'google', NOW(), NOW()
        )
        ON CONFLICT (email) DO UPDATE SET
          name = EXCLUDED.name,
          avatar = CASE 
            WHEN public.users.avatar IS NOT NULL AND public.users.avatar != '' AND public.users.avatar NOT LIKE '%dicebear%' AND public.users.avatar != '/default-avatar.png'
            THEN public.users.avatar 
            ELSE EXCLUDED.avatar 
          END,
          updated_at = NOW();
      `;
      console.log("✓ Google User tersimpan di Neon PostgreSQL:", normalizedEmail);
    } catch (dbErr) {
      console.warn("Gagal simpan Google user ke Neon DB:", dbErr);
    }
  }

  const sessionData = {
    id: userObj.id,
    name: userObj.name,
    email: normalizedEmail,
    role: role,
    title: title,
    division: division,
    badge: badge,
    avatar: avatarUrl,
    authProvider: "google",
    loginTime: new Date().toISOString(),
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  } catch (err) {
    console.error("Gagal menyimpan session Google login:", err);
  }

  return { success: true, user: sessionData };
};

// Ambil Seluruh Data User Unik
export const getUniqueRegisteredUsers = () => {
  const all = getAllUsers();
  const seen = new Set();
  const unique = [];

  for (const u of all) {
    const emailKey = (u.email || "").trim().toLowerCase();
    if (emailKey && !seen.has(emailKey)) {
      seen.add(emailKey);
      unique.push(u);
    }
  }
  return unique;
};

// ==========================================
// PERBARUI PROFIL USER (EDIT PROFILE)
// ==========================================
export const updateUserProfile = async ({
  email,
  name,
  division,
  title,
  avatar,
}) => {
  const normalizedEmail = (email || "").trim().toLowerCase();
  let updatedSessionUser = null;

  // 1. Update di LocalStorage USERS_KEY
  try {
    const raw = localStorage.getItem(USERS_KEY);
    let list = raw ? JSON.parse(raw) : [];
    let found = false;

    list = list.map((u) => {
      if (u.email.trim().toLowerCase() === normalizedEmail) {
        found = true;
        return {
          ...u,
          name: name !== undefined ? name : u.name,
          division: division !== undefined ? division : u.division,
          title: title !== undefined ? title : u.title,
          avatar: avatar !== undefined ? avatar : u.avatar,
        };
      }
      return u;
    });

    // Jika belum ada di list kustom (misal default accounts), cari dan masukkan
    if (!found) {
      const all = getAllUsers();
      const existing = all.find((u) => u.email.trim().toLowerCase() === normalizedEmail);
      if (existing) {
        list.push({
          ...existing,
          name: name !== undefined ? name : existing.name,
          division: division !== undefined ? division : existing.division,
          title: title !== undefined ? title : existing.title,
          avatar: avatar !== undefined ? avatar : existing.avatar,
        });
      }
    }

    localStorage.setItem(USERS_KEY, JSON.stringify(list));

    // 2. Update sesi aktif jika email sama
    const currentSession = getCurrentUser();
    if (currentSession && currentSession.email.trim().toLowerCase() === normalizedEmail) {
      updatedSessionUser = {
        ...currentSession,
        name: name !== undefined ? name : currentSession.name,
        division: division !== undefined ? division : currentSession.division,
        title: title !== undefined ? title : currentSession.title,
        avatar: avatar !== undefined ? avatar : currentSession.avatar,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSessionUser));
    }
  } catch (err) {
    console.error("Gagal update profil lokal:", err);
  }

  // 3. Simpan / Perbarui ke Neon PostgreSQL (Upsert Safe)
  if (sql) {
    try {
      const allUsers = getAllUsers();
      const targetUser = allUsers.find((u) => u.email.trim().toLowerCase() === normalizedEmail) || {};
      const finalRole = "user";
      const finalBadge = "User";
      const finalId = targetUser.id || `user-${Date.now()}`;
      const finalAuth = targetUser.authProvider || "google";
      const finalName = name !== undefined ? name : (targetUser.name || "");
      const finalDivision = division !== undefined ? division : (targetUser.division || "Social Media Division");
      const finalTitle = title !== undefined ? title : (targetUser.title || "Social Media Specialist");
      const finalAvatar = avatar !== undefined ? avatar : (targetUser.avatar || DEFAULT_AVATAR);

      await sql`
        INSERT INTO public.users (
          id, name, email, password, role, title, division, badge, avatar, auth_provider, created_at, updated_at
        ) VALUES (
          ${finalId}, ${finalName}, ${normalizedEmail}, '',
          ${finalRole}, ${finalTitle}, ${finalDivision}, ${finalBadge},
          ${finalAvatar}, ${finalAuth}, NOW(), NOW()
        )
        ON CONFLICT (email) DO UPDATE SET
          name = EXCLUDED.name,
          division = EXCLUDED.division,
          title = EXCLUDED.title,
          avatar = EXCLUDED.avatar,
          updated_at = NOW();
      `;
      console.log(`✓ Profil user ${normalizedEmail} berhasil disimpan/diperbarui di Neon DB`);
    } catch (dbErr) {
      console.warn("Gagal update profil di Neon DB:", dbErr);
    }
  }

  return {
    success: true,
    user: updatedSessionUser || getCurrentUser(),
    message: "Profil akun berhasil diperbarui.",
  };
};

// Logout
export const logoutUser = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (err) {
    console.error("Gagal logout:", err);
  }
};


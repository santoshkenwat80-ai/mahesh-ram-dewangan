import { db } from '../db.js';
import { AdminNotice } from '../models/AdminNotice.js';
import { isMongoConnected } from '../config/db.js';
export async function pushAdminNotice(input) {
  const created = db.addNotice(input);
  if (isMongoConnected()) {
    try {
      await AdminNotice.create({
        id: created.id,
        type: created.type,
        title: created.title,
        message: created.message,
        severity: created.severity,
        link: created.link,
        image: created.image,
        isRead: created.isRead
      });
    } catch (err) {
      console.warn("AdminNotice MongoDB write notice:", err);
    }
  }
  return created;
}

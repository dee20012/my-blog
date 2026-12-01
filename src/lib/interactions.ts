import type { D1DatabaseLike } from './db';

export type TargetType = 'diary' | 'meal';

export interface CommentItem {
  id: number;
  target_type: TargetType;
  target_id: number;
  author_role: string;
  author_name: string;
  body: string;
  created_at: string;
}

function getNowJstText(): string {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().replace('T', ' ').slice(0, 19);
}

export async function addLike(
  db: D1DatabaseLike,
  targetType: TargetType,
  targetId: number
): Promise<boolean> {
  if (!Number.isInteger(targetId) || targetId <= 0) return false;
  const table = targetType === 'diary' ? 'diaries' : 'meals';
  await db.prepare(`UPDATE ${table} SET likes = likes + 1 WHERE id = ?`).bind(targetId).run();
  return true;
}

export async function addComment(
  db: D1DatabaseLike,
  params: {
    targetType: TargetType;
    targetId: number;
    isAdmin: boolean;
    authorName: string;
    body: string;
  }
): Promise<{ ok: boolean; error?: string }> {
  const { targetType, targetId, isAdmin, authorName, body } = params;
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return { ok: false, error: 'コメント対象が見つかりません。' };
  }

  const trimmedBody = body.trim();
  if (!trimmedBody) {
    return { ok: false, error: 'コメントを入力してください。' };
  }
  if (trimmedBody.length > 500) {
    return { ok: false, error: 'コメントは500文字以内で入力してください。' };
  }

  const trimmedName = authorName.trim();
  const role = isAdmin ? 'A' : 'G';
  const displayName =
    trimmedName.length > 0
      ? trimmedName.slice(0, 30)
      : isAdmin
      ? '管理者（A）'
      : 'ゲスト（G）';

  const nowText = getNowJstText();

  await db
    .prepare(
      'INSERT INTO comments (target_type, target_id, author_role, author_name, body, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .bind(targetType, targetId, role, displayName, trimmedBody, nowText)
    .run();

  return { ok: true };
}

export async function deleteComment(db: D1DatabaseLike, commentId: number): Promise<boolean> {
  if (!Number.isInteger(commentId) || commentId <= 0) return false;
  await db.prepare('DELETE FROM comments WHERE id = ?').bind(commentId).run();
  return true;
}

export async function getCommentsByTargetType(
  db: D1DatabaseLike,
  targetType: TargetType
): Promise<Record<number, CommentItem[]>> {
  const res = await db
    .prepare(
      'SELECT id, target_type, target_id, author_role, author_name, body, created_at FROM comments WHERE target_type = ? ORDER BY id ASC'
    )
    .bind(targetType)
    .all<CommentItem>();

  const grouped: Record<number, CommentItem[]> = {};
  for (const row of res.results ?? []) {
    if (!grouped[row.target_id]) {
      grouped[row.target_id] = [];
    }
    grouped[row.target_id].push(row);
  }
  return grouped;
}
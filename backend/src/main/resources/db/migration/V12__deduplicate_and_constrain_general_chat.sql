INSERT IGNORE INTO conversation_members (conversation_id, user_id, joined_at)
SELECT '00000000-0000-0000-0000-000000000001', duplicate_member.user_id, duplicate_member.joined_at
FROM conversation_members duplicate_member
JOIN conversations duplicate_conversation
  ON duplicate_conversation.id = duplicate_member.conversation_id
WHERE duplicate_conversation.kind = 'GENERAL'
  AND duplicate_conversation.id <> '00000000-0000-0000-0000-000000000001';

UPDATE messages message
JOIN conversations duplicate_conversation
  ON duplicate_conversation.id = message.conversation_id
SET message.conversation_id = '00000000-0000-0000-0000-000000000001'
WHERE duplicate_conversation.kind = 'GENERAL'
  AND duplicate_conversation.id <> '00000000-0000-0000-0000-000000000001';

DELETE duplicate_member
FROM conversation_members duplicate_member
JOIN conversations duplicate_conversation
  ON duplicate_conversation.id = duplicate_member.conversation_id
WHERE duplicate_conversation.kind = 'GENERAL'
  AND duplicate_conversation.id <> '00000000-0000-0000-0000-000000000001';

DELETE duplicate_conversation
FROM conversations duplicate_conversation
WHERE duplicate_conversation.kind = 'GENERAL'
  AND duplicate_conversation.id <> '00000000-0000-0000-0000-000000000001';

ALTER TABLE conversations
    ADD COLUMN general_chat_guard TINYINT
        GENERATED ALWAYS AS (CASE WHEN kind = 'GENERAL' THEN 1 ELSE NULL END) STORED,
    ADD UNIQUE KEY uk_single_general_conversation (general_chat_guard);

-- Demo seed data
insert into schools (id, name, country)
values ('11111111-1111-1111-1111-111111111111', 'Atlas Primary', 'Morocco')
on conflict do nothing;

insert into profiles (id, role, school_id, full_name, preferred_lang)
values ('22222222-2222-2222-2222-222222222222', 'school_admin', '11111111-1111-1111-1111-111111111111', 'Admin Demo', 'fr')
on conflict do nothing;

insert into tests (id, school_id, title, language, duration_seconds, pass_score_percent, is_published)
values (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'Cognitive Skills / Readiness Assessment',
  'fr',
  1800,
  70,
  true
)
on conflict do nothing;

insert into questions (id, test_id, prompt, points, order_index)
values
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333333', 'Which number completes the sequence? 2, 4, 6, __', 1, 1),
  ('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333333', 'Choisissez le synonyme de "rapide".', 1, 2),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333333', 'Select the missing shape in the pattern.', 1, 3)
on conflict do nothing;

insert into question_options (question_id, label, is_correct, order_index)
values
  ('44444444-4444-4444-4444-444444444441', '7', false, 1),
  ('44444444-4444-4444-4444-444444444441', '8', true, 2),
  ('44444444-4444-4444-4444-444444444441', '10', false, 3),
  ('44444444-4444-4444-4444-444444444442', 'lent', false, 1),
  ('44444444-4444-4444-4444-444444444442', 'vite', true, 2),
  ('44444444-4444-4444-4444-444444444442', 'lourd', false, 3),
  ('44444444-4444-4444-4444-444444444443', 'A', true, 1),
  ('44444444-4444-4444-4444-444444444443', 'B', false, 2),
  ('44444444-4444-4444-4444-444444444443', 'C', false, 3);

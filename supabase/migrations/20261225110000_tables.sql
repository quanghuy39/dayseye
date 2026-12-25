-- File 1/4: tạo hàm "hôm nay" và 9 bảng. Xem mục 6 của bản thiết kế.

-- "Hôm nay" theo giờ Việt Nam. Mọi quy tắc về ngày trong database đều gọi hàm này.
create function public.today_vn() returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

-- 1. Cài đặt chung, luôn chỉ có một dòng (id = 1).
create table public.app_settings (
  id int primary key default 1 check (id = 1),
  max_users int not null check (max_users >= 0),
  question_start_date date not null
);
insert into public.app_settings (max_users, question_start_date) values (10, '2026-12-21');

-- 2. Hồ sơ. "on delete cascade": xóa tài khoản thì dòng này tự xóa theo.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50)
);

-- 3. Loại nhật ký.
-- user_id mặc định là người đang đăng nhập (auth.uid()), giao diện không cần gửi lên.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 50),
  color text not null check (color in ('#F3D3CC', '#E3DAFF', '#DDE3B5', '#C9DDF5', '#FFE09A', '#E9E2D6')),
  is_default boolean not null default false,
  unique (id, user_id) -- để bảng entries nối bằng cả hai cột
);
create index on public.categories (user_id);
-- Mỗi người chỉ có một loại mặc định.
create unique index one_default_category on public.categories (user_id) where is_default;

-- 4. Cảm xúc.
create table public.moods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 50),
  flower text not null check (flower in ('cuc', 'mai', 'cam', 'sen', 'sao')),
  color text not null check (color in ('#FDBB2E', '#C6B5F5', '#F6EBCF', '#8FB6EA', '#F0957F', '#C9DB6A', '#F3B8C6', '#7CC4B4')),
  face text not null check (face in ('cuoi', 'nhe', 'thang', 'buon', 'lo')),
  position int not null default 0,
  is_hidden boolean not null default false,
  unique (id, user_id)
);
create index on public.moods (user_id);

-- 5. Bài nhật ký.
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  entry_date date not null default public.today_vn(),
  title text not null default '' check (char_length(title) <= 200),
  content jsonb,
  content_text text not null default '',
  mood_id uuid,
  status text not null default 'draft' check (status in ('draft', 'done')),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  -- Khóa ngoại gồm cả user_id, nên không gắn được loại hay cảm xúc của người khác.
  foreign key (category_id, user_id) references public.categories (id, user_id),
  foreign key (mood_id, user_id) references public.moods (id, user_id)
);
create index on public.entries (user_id, entry_date);
create index on public.entries (category_id, user_id);
create index on public.entries (mood_id, user_id);

-- 6. 365 câu hỏi.
create table public.questions (
  position int primary key check (position between 1 and 365),
  topic text not null,
  level text not null check (level in ('Nhẹ', 'Vừa', 'Sâu')),
  text text not null,
  follow_up text not null
);

-- 7. Câu trả lời: mỗi người một dòng cho mỗi ngày.
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_date date not null,
  question_position int not null references public.questions (position),
  content text not null check (btrim(content) <> ''),
  answered_at timestamptz not null default now(),
  unique (user_id, question_date)
);
create index on public.answers (question_position);

-- 8. Thư. Bảng này không chứa nội dung, nên xem được cả khi thư còn niêm phong.
create table public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  created_at timestamptz not null default now(),
  open_date date not null,
  opened_at timestamptz,
  reply text,
  replied_at timestamptz,
  unique (id, user_id)
);
create index on public.letters (user_id);

-- 9. Nội dung thư, để riêng vì chỉ được đọc khi đến ngày mở.
create table public.letter_contents (
  letter_id uuid primary key,
  user_id uuid not null,
  content text not null check (btrim(content) <> ''),
  foreign key (letter_id, user_id) references public.letters (id, user_id) on delete cascade
);
create index on public.letter_contents (letter_id, user_id);

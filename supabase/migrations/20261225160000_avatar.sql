-- Ảnh đại diện: chỉ thêm cột vào bảng profiles. Người dùng cũ tự có kiểu chữ cái đầu ('initial').
-- Danh sách màu hoa giống bảng moods, màu nền giống bảng categories.
alter table public.profiles
  add column avatar_kind text not null default 'initial'
    check (avatar_kind in ('initial', 'flower', 'photo')),
  add column avatar_flower text not null default 'cuc'
    check (avatar_flower in ('cuc', 'mai', 'cam', 'sen', 'sao')),
  add column avatar_color text not null default '#FDBB2E'
    check (avatar_color in ('#FDBB2E', '#C6B5F5', '#F6EBCF', '#8FB6EA', '#F0957F', '#C9DB6A', '#F3B8C6', '#7CC4B4')),
  add column avatar_background text not null default '#E3DAFF'
    check (avatar_background in ('#F3D3CC', '#E3DAFF', '#DDE3B5', '#C9DDF5', '#FFE09A', '#E9E2D6')),
  -- Ảnh JPEG nhỏ, lưu thẳng dạng chữ. Trống nghĩa là chưa có ảnh.
  add column avatar_photo text
    check (char_length(avatar_photo) <= 100000 and avatar_photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
  -- Chọn kiểu ảnh thì phải có ảnh.
  add constraint avatar_photo_required check (avatar_kind <> 'photo' or avatar_photo is not null);

-- Quyền đọc đã có cho cả bảng. Policy cũ chỉ cho sửa dòng của chính mình, nên chỉ cần thêm quyền sửa cột.
grant update (avatar_kind, avatar_flower, avatar_color, avatar_background, avatar_photo)
  on public.profiles to authenticated;

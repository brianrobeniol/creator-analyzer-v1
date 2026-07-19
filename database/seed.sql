insert into users (email, name, password_hash)
values ('demo@suite06.co', 'Suite 06 Demo', 'replace-with-bcrypt-hash')
on conflict (email) do nothing;


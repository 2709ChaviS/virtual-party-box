-- Share links are meant to be passed around, so we keep the share token readable (the manage token stays hashed only).
alter table boxes add column share_token text unique;

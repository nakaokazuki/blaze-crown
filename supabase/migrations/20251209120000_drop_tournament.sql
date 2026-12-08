-- 大会トーナメント機能の削除（テーブル・ストレージ）
drop table if exists public.tournament_matches;
drop table if exists public.tournament_participants;
drop table if exists public.tournaments;
drop type if exists public.tournament_status;

delete from storage.buckets where id = 'tournament-images';
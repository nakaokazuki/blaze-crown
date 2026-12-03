import { CommentForm } from './CommentForm';
import { CommentList } from './CommentList';
import { useComments } from './useComments';

type Props = {
  articleId: string;
};

export default function CommentsSection({ articleId }: Props) {
  const { comments, loading, error, refresh } = useComments(articleId);

  return (
    <div id="comments">
      <CommentList comments={comments} loading={loading} error={error} />
      <div className="mt-6 border-t-2 border-zinc-200 pt-6">
        <CommentForm articleId={articleId} onSubmitted={() => void refresh()} />
      </div>
    </div>
  );
}

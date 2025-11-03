

export const flattenComments = (comment) => {
  let text = `${comment.author}: ${comment.text}\n`;
  if (comment.replies.length > 0) {
    comment.replies.forEach((r) => {
      text += flattenComments(r);
    });
  }
  return text;
};

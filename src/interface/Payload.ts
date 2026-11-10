import ACTION_TYPE from "../enum/ActionType";

export default interface Payload {
  action: ACTION_TYPE;
  data: string;
  // GET_BOOKMARKS with empty data: list bookmarks with this tag. Omitted,
  // the first tag is used. REORDER_TAG: the tag being reordered.
  tag?: string;
  // SET_TAGS: the bookmark's new tags.
  tags?: string[];
  // REORDER_TAG: the tag's bookmark ids in their new order.
  ids?: string[];
}

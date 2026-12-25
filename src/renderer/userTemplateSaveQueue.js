export function createUserTemplateSaveQueue({ getRows, saveRows }) {
  let tail = Promise.resolve();
  let pendingRows;

  function update(updater) {
    const operation = async () => {
      const currentRows = pendingRows || [...(getRows() || [])];
      const nextRows = updater([...currentRows]);
      pendingRows = nextRows;
      const result = await saveRows(nextRows);
      if (pendingRows === nextRows) pendingRows = undefined;
      return result;
    };
    const result = tail.then(operation, operation);
    tail = result;
    return result;
  }

  return { update, flush: () => tail };
}

/*
 take done tasks and total tasks
 and return the percentage of the
 tasks that are done
*/
export function getPercent(done, total) {
  //no tasks is 0%
  if (total === 0) {
    return 0;
  }

  return Math.round((done / total) * 100);
}

import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 's1-t6',
  location: 'us-east4'
};

export const createUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser');
}
createUserRef.operationName = 'CreateUser';

export function createUser(dc) {
  return executeMutation(createUserRef(dc));
}

export const listExercisesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListExercises');
}
listExercisesRef.operationName = 'ListExercises';

export function listExercises(dc) {
  return executeQuery(listExercisesRef(dc));
}

export const updateExerciseRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateExercise', inputVars);
}
updateExerciseRef.operationName = 'UpdateExercise';

export function updateExercise(dcOrVars, vars) {
  return executeMutation(updateExerciseRef(dcOrVars, vars));
}

export const listPublicWorkoutRoutinesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPublicWorkoutRoutines');
}
listPublicWorkoutRoutinesRef.operationName = 'ListPublicWorkoutRoutines';

export function listPublicWorkoutRoutines(dc) {
  return executeQuery(listPublicWorkoutRoutinesRef(dc));
}


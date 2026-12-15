const pool = require('../config/database');
const { fetchMasterActivities } = require('../services/activityService');
/*const { DEFAULT_ACTIVITIES } = require('../services/activityService');*/ //removed duplicates

//describe() is a predefined Jest function and used to group related tests together
describe('fetchMasterActivities Integration Tests', () => {  

    //'fetchMasterActivities Integration Tests' is just a name/description. You can change it 
    test('should return active activities in alphabetical order', async () => { 
         const [expectedRows] = await pool.query(
            `SELECT activity_id, activity_name FROM master_activities WHERE is_active = 1`
         );                  

         //Independently sort the expected records so their order matches the 'ORDER BY' sorting in activityService
         expectedRows.sort((a, b) => 
           a.activity_name.localeCompare(b.activity_name); //sort alphabetically
         ); 

         const result = await fetchMasterActivities();

         if (expectedRows.length > 0) {
            expect(result).toEqual(expectedRows);
         }          

    });

    afterAll(async () => { //Jest function that runs after all tests are finished.
        await pool.end();
    });

});
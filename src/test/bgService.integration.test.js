const pool = require('../config/database');
const { addBloodGlucoseEntry, updateBloodGlucoseEntry } = require('../services/bloodGlucoseService');

beforeAll( async ()=> {
   await pool.query(`SELECT 1`);
});

let result;

let input = {
   customerId: 5,   
   bloodGlucoseEventId: 2,
   bloodGlucoseValue: 110,
   eventLocalDatetime: '2026-04-01 12:00:00'
};


/*
 In the below code,
 - Avoids repeating the insert operation in every test.
 - Creates a fresh database record before each test.
 - Makes the tests independent.*/
beforeEach( async ()=> {   
  result = await addBloodGlucoseEntry(input);
  console.log("New record is added to the database",result);  
});

describe('addBloodGlucoseEntry integration tests', () => {
  
     test('Should store blood glucose data entry into database', async () => {         
              
         const [rows] = await pool.query(
            `SELECT * FROM customer_blood_glucose_data WHERE customer_blood_glucose_id = ?`,    
              [result.id]          
         );         

         //verify database record
         expect(rows).toHaveLength(1);

         expect(rows[0].customer_id).toBe(input.customerId);
         expect(rows[0].blood_glucose_event_id).toBe(input.bloodGlucoseEventId);
         expect(rows[0].blood_glucose_value).toBe(input.bloodGlucoseValue);

         const formattedDate = new Date(rows[0].event_local_datetime)
  .toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
         expect(formattedDate).toBe(input.eventLocalDatetime);

         expect(rows[0].is_active).toBe(1);
      });     
     
});

describe('updateBloodGlucoseEntry integration tests', () => {
   test('Should update blood glucose data entry into database', async () => {    
      const {customerId, ...rest} = input; //destruturing 

      /*
       In the below code,
        - customerId is extracted separately.
        - rest contains the remaining properties.
        - entryId is inserted after customerId.
        - bloodGlucoseValue: 125 overrides the original value of 110.
      */  
      const newInput = {
         customerId,
         entryId: result.id,
         ...rest,  //using spread operating after destructuring, remaining properties will not repeat
         bloodGlucoseValue: 125
      };
      
      const updatedResult = await updateBloodGlucoseEntry(newInput);            

      const [row] = await pool.query(
         `SELECT * FROM customer_blood_glucose_data WHERE customer_blood_glucose_id=?`,
         [updatedResult.id]
      );

      /*
        You are verifying the actual database record instead of relying only 
        on the service function's returned response. This is important in integration testing.
      */
      expect(row).toHaveLength(1);
      expect(row[0].customer_id).toBe(updatedResult.customerId);
      expect(row[0].customer_blood_glucose_id).toBe(updatedResult.id);
      expect(row[0].blood_glucose_event_id).toBe(updatedResult.bloodGlucoseEventId);
      expect(row[0].blood_glucose_value).toBe(updatedResult.bloodGlucoseValue);

      const formattedDate = new Date(row[0].event_local_datetime)
  .toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
      expect(formattedDate).toBe(updatedResult.eventLocalDatetime);

      expect(row[0].is_active).toBe(1);
   });   
   
});

afterEach( async () => {
 
  /*
    Each test deletes its own inserted record.
  */  
  if(result.id?.id){  
   await pool.query(
      `DELETE FROM customer_blood_glucose_data WHERE customer_blood_glucose_id=?`,
       [result.id]
   );
   console.log(result.id+" record is deleted");
   result = null;
  }

});

afterAll(async () => {
   await pool.end();
 });
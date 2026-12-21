from boto3.dynamodb.conditions import Key

from functions.db import table
from functions.responses import json_response
from functions.towns import normalize_town


def handler(event, context):
    # TODO: read ?town=... from event["queryStringParameters"] (it is None when there are no parameters)
    #       and normalize it exactly the way sync_chargers did when writing.

    params = event.get("queryStringParameters") or None
    town = normalize_town(params.get("town"))
    if not town:
        return json_response(400, {"error": "Upisi grad, npr. /chargers?town=Beograd"})
    

    # TODO: Query the table's GSI for that town. Not a Scan: it would read the whole table.
    
    query = {"IndexName": "TownIndex", "KeyConditionExpression": Key("town").eq(town)}
    chargers = []
    while True:
        response = table.query(IndexName="TownIndex", KeyConditionExpression=Key("town").eq(town))
        chargers.extend(response["Item"])
        if "LastEvaluatedKey" not in response:
            break
        query["ExclusiveStartKey"] = response["LastEvaluatedKey"]

    # TODO: return json_response(200, {...}) with the chargers and how many there are
    return json_response(200, {"town": town, "count": len(chargers), "chargers": chargers})
